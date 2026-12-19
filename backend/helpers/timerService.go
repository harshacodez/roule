package helpers

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"sync"
	"time"

	"roule/recovery"

	"github.com/redis/go-redis/v9"
)

// Timer represents a simple timer
type Timer struct {
	ID        string    `json:"id"`
	Type      string    `json:"type"`
	ExpiresAt time.Time `json:"expires_at"`
	GameID    string    `json:"game_id"`
}

// TimerCallback is called when a timer expires
type TimerCallback func(timer Timer)

// TimerService manages distributed timers using Redis
type TimerService struct {
	redis     *redis.Client
	ctx       context.Context
	cancel    context.CancelFunc
	callbacks []TimerCallback
	mu        sync.RWMutex
	wg        sync.WaitGroup
	ready     chan struct{}
}

const (
	timerZSet    = "timers:pending" // Sorted set: score=expiry timestamp, member=timer ID
	timerHashKey = "timers:data"    // Hash: field=timer ID, value=timer JSON
	timerLockKey = "timers:lock:%s" // Lock for processing individual timers
	pollInterval = 500 * time.Millisecond
	lockTTL      = 10 * time.Second
)

var (
	instance *TimerService
	once     sync.Once
)

// InitTimerService initializes the timer service (call once in main.go)
func InitTimerService(redisClient *redis.Client) *TimerService {
	once.Do(func() {
		ctx, cancel := context.WithCancel(context.Background())
		instance = &TimerService{
			redis:     redisClient,
			ctx:       ctx,
			cancel:    cancel,
			callbacks: make([]TimerCallback, 0),
			ready:     make(chan struct{}),
		}
		instance.start()
	})
	return instance
}

// Timers returns the timer service instance (call from anywhere after init)
func Timers() *TimerService {
	if instance == nil {
		panic("TimerService not initialized - call InitTimerService first in main.go")
	}
	return instance
}

// OnExpire registers a callback for when timers expire
func (s *TimerService) OnExpire(cb TimerCallback) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.callbacks = append(s.callbacks, cb)
}

// Start creates and starts a new timer
// Returns the timer ID
func (s *TimerService) Start(gameID, timerType string, duration time.Duration) (string, error) {
	if duration <= 0 {
		return "", fmt.Errorf("duration must be positive")
	}

	// Create unique timer ID
	timerID := fmt.Sprintf("%s:%s:%d", gameID, timerType, time.Now().UnixNano())
	expiresAt := time.Now().Add(duration)

	timer := Timer{
		ID:        timerID,
		Type:      timerType,
		ExpiresAt: expiresAt,
		GameID:    gameID,
	}

	timerJSON, err := json.Marshal(timer)
	if err != nil {
		return "", fmt.Errorf("failed to marshal timer: %w", err)
	}

	// Atomic: add to sorted set + store data
	pipe := s.redis.TxPipeline()
	pipe.ZAdd(s.ctx, timerZSet, redis.Z{
		Score:  float64(expiresAt.UnixMilli()), // Use milliseconds for precision
		Member: timerID,
	})
	pipe.HSet(s.ctx, timerHashKey, timerID, timerJSON)

	if _, err := pipe.Exec(s.ctx); err != nil {
		return "", fmt.Errorf("failed to create timer: %w", err)
	}

	log.Printf("[Timer] Started: id=%s type=%s duration=%v", timerID, timerType, duration)
	return timerID, nil
}

// Cancel cancels a timer by ID
func (s *TimerService) Cancel(timerID string) error {
	pipe := s.redis.TxPipeline()
	pipe.ZRem(s.ctx, timerZSet, timerID)
	pipe.HDel(s.ctx, timerHashKey, timerID)

	if _, err := pipe.Exec(s.ctx); err != nil {
		return fmt.Errorf("failed to cancel timer: %w", err)
	}

	log.Printf("[Timer] Cancelled: id=%s", timerID)
	return nil
}

// CancelByGameAndType cancels all timers matching game ID and type
func (s *TimerService) CancelByGameAndType(gameID, timerType string) error {
	// Get all timer IDs
	timerIDs, err := s.redis.ZRange(s.ctx, timerZSet, 0, -1).Result()
	if err != nil {
		return fmt.Errorf("failed to get timers: %w", err)
	}

	prefix := fmt.Sprintf("%s:%s:", gameID, timerType)
	for _, id := range timerIDs {
		if len(id) >= len(prefix) && id[:len(prefix)] == prefix {
			s.Cancel(id)
		}
	}

	return nil
}

// GetTimeRemaining returns the time remaining for a timer
func (s *TimerService) GetTimeRemaining(timerID string) (time.Duration, error) {
	timerJSON, err := s.redis.HGet(s.ctx, timerHashKey, timerID).Result()
	if err == redis.Nil {
		return 0, fmt.Errorf("timer not found")
	}
	if err != nil {
		return 0, err
	}

	var timer Timer
	if err := json.Unmarshal([]byte(timerJSON), &timer); err != nil {
		return 0, err
	}

	remaining := time.Until(timer.ExpiresAt)
	if remaining < 0 {
		return 0, nil
	}
	return remaining, nil
}

// Shutdown gracefully stops the timer service
func (s *TimerService) Shutdown() {
	log.Println("[Timer] Shutting down...")
	s.cancel()
	s.wg.Wait()
	log.Println("[Timer] Shutdown complete")
}

// start begins the background processor
func (s *TimerService) start() {
	s.wg.Add(1)
	go func() {
		defer recovery.RecoverPanicWithLabel("TimerProcessor")()
		s.processor()
	}()
	log.Println("[Timer] Service started")
}

// processor polls for expired timers
func (s *TimerService) processor() {
	defer s.wg.Done()

	ticker := time.NewTicker(pollInterval)
	defer ticker.Stop()

	for {
		select {
		case <-s.ctx.Done():
			log.Println("[Timer] Processor stopped")
			return
		case <-ticker.C:
			s.processExpired()
		}
	}
}

// processExpired finds and handles all expired timers
func (s *TimerService) processExpired() {
	now := time.Now().UnixMilli()

	// Get all expired timer IDs (score <= now)
	timerIDs, err := s.redis.ZRangeByScore(s.ctx, timerZSet, &redis.ZRangeBy{
		Min: "-inf",
		Max: fmt.Sprintf("%d", now),
	}).Result()

	if err != nil {
		log.Printf("[Timer] ERROR polling expired timers: %v", err)
		return
	}

	for _, timerID := range timerIDs {
		s.handleExpired(timerID)
	}
}

// handleExpired processes a single expired timer
func (s *TimerService) handleExpired(timerID string) {
	// Try to acquire lock (prevents duplicate processing across instances)
	lockKey := fmt.Sprintf(timerLockKey, timerID)
	acquired, err := s.redis.SetNX(s.ctx, lockKey, "1", lockTTL).Result()
	if err != nil || !acquired {
		return // Another instance is handling this timer
	}
	defer s.redis.Del(s.ctx, lockKey)

	// Get timer data
	timerJSON, err := s.redis.HGet(s.ctx, timerHashKey, timerID).Result()
	if err == redis.Nil {
		// Timer was already processed or cancelled, just clean up
		s.redis.ZRem(s.ctx, timerZSet, timerID)
		return
	}
	if err != nil {
		log.Printf("[Timer] ERROR getting timer data for %s: %v", timerID, err)
		return
	}

	var timer Timer
	if err := json.Unmarshal([]byte(timerJSON), &timer); err != nil {
		log.Printf("[Timer] ERROR unmarshaling timer %s: %v", timerID, err)
		return
	}

	// Remove from Redis (do this BEFORE callback to prevent re-processing)
	pipe := s.redis.TxPipeline()
	pipe.ZRem(s.ctx, timerZSet, timerID)
	pipe.HDel(s.ctx, timerHashKey, timerID)
	pipe.Exec(s.ctx)

	log.Printf("[Timer] Expired: id=%s type=%s game=%s", timerID, timer.Type, timer.GameID)

	// Fire callbacks
	s.fireCallbacks(timer)
}

// fireCallbacks notifies all registered callbacks
func (s *TimerService) fireCallbacks(timer Timer) {
	s.mu.RLock()
	callbacks := make([]TimerCallback, len(s.callbacks))
	copy(callbacks, s.callbacks)
	s.mu.RUnlock()

	for _, cb := range callbacks {
		// Run in goroutine so one slow callback doesn't block others
		go func(callback TimerCallback) {
			defer recovery.RecoverPanicWithLabel("TimerCallback")()
			callback(timer)
		}(cb)
	}
}
