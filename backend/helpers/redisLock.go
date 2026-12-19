package helpers

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/redis/go-redis/v9"
)

// Locker is the interface for a distributed or local local lock.
// The user of Lock must call Unlock when done.
type Locker interface {
	Unlock(ctx context.Context) error
}

// In-memory channel-based Mutex that supports Context timeouts
type localMutex struct {
	token chan struct{}
}

func newLocalMutex() *localMutex {
	lm := &localMutex{token: make(chan struct{}, 1)}
	lm.token <- struct{}{} // Initialize with 1 token available
	return lm
}

func (lm *localMutex) LockContext(ctx context.Context) error {
	select {
	case <-lm.token:
		return nil // Acquired
	case <-ctx.Done():
		return ctx.Err() // Timeout or cancelled
	}
}

func (lm *localMutex) Unlock() {
	select {
	case lm.token <- struct{}{}:
		// Released successfully
	default:
		// Already unlocked
	}
}

var (
	gameLocks sync.Map // map[string]*localMutex
)

type localLocker struct {
	gameID string
	mu     *localMutex
}

func (ll *localLocker) Unlock(ctx context.Context) error {
	ll.mu.Unlock()
	return nil
}

// Lock acquires a safe, high-speed lock for a specific game ID.
// Because the backend and Redis run on a single machine, we use a local in-memory
// lock mapped to the Game ID to completely bypass Redis socket overhead,
// allowing massive scaling (100,000+ games) without state corruption.
func Lock(ctx context.Context, client *redis.Client, gameID string) (Locker, error) {
	// 1. Get or create the unified lock for this specific game
	actual, _ := gameLocks.LoadOrStore(gameID, newLocalMutex())
	mu := actual.(*localMutex)

	// 2. Set the maximum time we're willing to wait for the lock (4 seconds)
	maxWait := 4 * time.Second
	timeoutCtx, cancel := context.WithTimeout(ctx, maxWait)
	defer cancel()

	// 3. Attempt to acquire the in-memory lock
	if err := mu.LockContext(timeoutCtx); err != nil {
		return nil, errors.New("failed to acquire local lock for game " + gameID + " (contention timeout)")
	}

	return &localLocker{
		gameID: gameID,
		mu:     mu,
	}, nil
}
