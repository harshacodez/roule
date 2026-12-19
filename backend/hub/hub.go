// hub/hub.go
//
// Production-ready WebSocket hub with Redis pub/sub for horizontal scaling.
// Optimized for minimal allocations, zero-copy operations where possible,
// and graceful degradation under load.

package hub

import (
	"context"
	"encoding/json"
	"log"
	"sync"
	"sync/atomic"
	"time"

	"roule/config"
	"roule/recovery"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

// WSConn is the minimal interface for a WebSocket connection.
type WSConn interface {
	WriteMessage(messageType int, data []byte) error
	SetWriteDeadline(t time.Time) error
	Close() error
}

// Client represents a connected user.
type Client struct {
	Conn   WSConn
	Send   chan []byte
	GameID string
	UID    string

	// Internal: prevents double-close and tracks state.
	closed atomic.Bool
}

// Options configures the Hub.
type Options struct {
	SendQueue         int           // Per-client send buffer; default 64
	UseRedis          bool          // Enable Redis pub/sub for clustering
	RedisChan         string        // Redis channel name; default "roule:hub:global"
	RedisReconnectMax time.Duration // Max backoff for Redis reconnect; default 30s
	WriteTimeout      time.Duration // WebSocket write deadline; default 10s
	Logger            *log.Logger
}

// BroadcastRequest defines a message to be sent.
type BroadcastRequest struct {
	GameID     string
	Payload    []byte
	ExcludeUID string // UID to exclude from broadcast
	TargetUID  string // If set, send only to this UID
}

// QueryRequest for checking client connectivity.
type QueryRequest struct {
	UID          string
	ActiveClient *Client // if non-nil, checks pointer equality (IsActiveClient semantics)
	Response     chan<- bool
}

// Metrics exposes hub statistics for monitoring.
type Metrics struct {
	ClientsConnected    int64
	RoomsActive         int64
	MessagesBroadcast   int64
	MessagesDropped     int64
	RedisPublished      int64
	RedisReceived       int64
	RedisErrors         int64
	ClientsDisconnected int64
}

// Hub manages clients and message broadcasting with Redis clustering support.
type Hub struct {
	opts Options

	// Channels for thread-safe operations
	register           chan *Client
	unregister         chan *Client
	broadcast          chan BroadcastRequest
	query              chan QueryRequest
	roomCountQuery     chan RoomCountRequest
	kickSpectatorQuery chan KickSpectatorRequest
	done               chan struct{}

	// State protected by the main loop (no mutex needed)
	rooms map[string]map[*Client]struct{}

	// UID index for O(1) lookups instead of O(rooms * clients)
	uidIndex map[string]*Client

	// Instance ID for Redis message deduplication
	instance string

	// Redis client (nil if Redis disabled)
	redisCli *redis.Client

	// Lifecycle management
	wg       sync.WaitGroup
	shutdown atomic.Bool

	// Metrics (atomic for lock-free reads)
	metrics struct {
		clientsConnected    atomic.Int64
		roomsActive         atomic.Int64
		messagesBroadcast   atomic.Int64
		messagesDropped     atomic.Int64
		redisPublished      atomic.Int64
		redisReceived       atomic.Int64
		redisErrors         atomic.Int64
		clientsDisconnected atomic.Int64
	}

	// Object pools for allocation reduction
	broadcastPool sync.Pool
	redisEnvPool  sync.Pool
}

// redisEnvelope is the wire format for Redis pub/sub messages.
type redisEnvelope struct {
	Instance string `json:"i"`
	GameID   string `json:"g"`
	ToUID    string `json:"t,omitempty"`
	Exclude  string `json:"e,omitempty"`
	Payload  []byte `json:"p"`
}

// New creates a new Hub instance. Call Run() to start processing.
func New(opts Options) *Hub {
	// Apply defaults
	if opts.SendQueue <= 0 {
		opts.SendQueue = 256
	}
	if opts.RedisChan == "" {
		opts.RedisChan = "roule:hub:global"
	}
	if opts.RedisReconnectMax <= 0 {
		opts.RedisReconnectMax = 30 * time.Second
	}
	if opts.WriteTimeout <= 0 {
		opts.WriteTimeout = 10 * time.Second
	}
	if opts.Logger == nil {
		opts.Logger = log.Default()
	}

	h := &Hub{
		opts:               opts,
		register:           make(chan *Client, 2048),
		unregister:         make(chan *Client, 2048),
		broadcast:          make(chan BroadcastRequest, 8192),
		query:              make(chan QueryRequest, 512),
		roomCountQuery:     make(chan RoomCountRequest, 512),
		kickSpectatorQuery: make(chan KickSpectatorRequest, 256),
		done:               make(chan struct{}),
		rooms:              make(map[string]map[*Client]struct{}, 1024),
		uidIndex:           make(map[string]*Client, 4096),
		instance:           uuid.New().String()[:8], // Short ID saves bytes in Redis
	}

	// Initialize object pools
	h.broadcastPool = sync.Pool{
		New: func() interface{} {
			return &BroadcastRequest{}
		},
	}
	h.redisEnvPool = sync.Pool{
		New: func() interface{} {
			return &redisEnvelope{}
		},
	}

	if opts.UseRedis {
		h.redisCli = config.GetRedisClient()
	}

	return h
}

// Run starts the hub's message processing loops.
// Blocks until the provided context is canceled.
func (h *Hub) Run(ctx context.Context) {
	h.opts.Logger.Printf("Hub starting (instance=%s, redis=%v)", h.instance, h.redisCli != nil)
	defer func() {
		close(h.done)
		h.opts.Logger.Println("Hub stopped")
	}()

	// Start Redis subscriber with automatic reconnection
	if h.redisCli != nil {
		h.wg.Add(1)
		go func() {
			defer recovery.RecoverPanicWithLabel("HubRedisSubscriber")()
			h.redisSubscriber(ctx)
		}()
	}

	for {
		select {
		case <-ctx.Done():
			h.shutdown.Store(true)
			h.drainAndClose()
			h.wg.Wait()
			return

		case client := <-h.register:
			h.registerClient(client)

		case client := <-h.unregister:
			h.unregisterClient(client)

		case req := <-h.broadcast:
			h.handleBroadcast(req)

		case req := <-h.query:
			h.handleQuery(req)

		case req := <-h.roomCountQuery:
			h.handleRoomCountQuery(req)

		case req := <-h.kickSpectatorQuery:
			h.handleKickSpectator(req)
		}
	}
}

// drainAndClose processes remaining messages and closes all clients.
func (h *Hub) drainAndClose() {
	// Drain pending broadcasts with a timeout
	drainCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

DrainLoop:
	for {
		select {
		case <-drainCtx.Done():
			break DrainLoop
		case req := <-h.broadcast:
			h.handleBroadcast(req)
		default:
			break DrainLoop
		}
	}

	// Close all clients
	for _, room := range h.rooms {
		for client := range room {
			h.closeClient(client)
		}
	}
	h.rooms = nil
	h.uidIndex = nil
}

// Register adds a client to the hub.
func (h *Hub) Register(c *Client) {
	if h.shutdown.Load() {
		return
	}
	if c.Send == nil {
		c.Send = make(chan []byte, h.opts.SendQueue)
	}
	select {
	case h.register <- c:
	case <-h.done:
	}
}

// Unregister removes a client from the hub.
func (h *Hub) Unregister(c *Client) {
	if h.shutdown.Load() {
		return
	}
	select {
	case h.unregister <- c:
	case <-h.done:
	}
}

// Broadcast sends a message based on the request criteria.
func (h *Hub) Broadcast(ctx context.Context, req BroadcastRequest) {
	if h.shutdown.Load() {
		return
	}

	// Local broadcast (non-blocking with fallback)
	select {
	case h.broadcast <- req:
	default:
		// Channel full - apply backpressure via blocking send
		select {
		case h.broadcast <- req:
		case <-ctx.Done():
			return
		case <-h.done:
			return
		}
	}

	// Publish to Redis for other instances (fire-and-forget with metrics)
	if h.redisCli != nil {
		h.wg.Add(1)
		go func() {
			defer recovery.RecoverPanicWithLabel("HubPublishRedis")()
			h.publishRedis(ctx, req)
		}()
	}
}

// IsClientConnected checks if a client with the given UID is connected.
func (h *Hub) IsClientConnected(uid string) bool {
	if uid == "" || h.shutdown.Load() {
		return false
	}

	respChan := make(chan bool, 1)
	req := QueryRequest{UID: uid, Response: respChan}

	select {
	case h.query <- req:
		select {
		case result := <-respChan:
			return result
		case <-time.After(50 * time.Millisecond):
			return false
		}
	case <-time.After(50 * time.Millisecond):
		return false
	case <-h.done:
		return false
	}
}

// IsActiveClient returns true only if the given client pointer is the currently
// registered connection for that UID.  This distinguishes a stale goroutine
// (whose UID has since been taken over by a new connection) from a genuinely
// disconnected player.
func (h *Hub) IsActiveClient(uid string, client *Client) bool {
	if uid == "" || client == nil || h.shutdown.Load() {
		return false
	}

	respChan := make(chan bool, 1)
	req := QueryRequest{UID: uid, ActiveClient: client, Response: respChan}

	select {
	case h.query <- req:
		select {
		case result := <-respChan:
			return result
		case <-time.After(50 * time.Millisecond):
			return false
		}
	case <-time.After(50 * time.Millisecond):
		return false
	case <-h.done:
		return false
	}
}

// GetMetrics returns current hub statistics.
func (h *Hub) GetMetrics() Metrics {
	return Metrics{
		ClientsConnected:    h.metrics.clientsConnected.Load(),
		RoomsActive:         h.metrics.roomsActive.Load(),
		MessagesBroadcast:   h.metrics.messagesBroadcast.Load(),
		MessagesDropped:     h.metrics.messagesDropped.Load(),
		RedisPublished:      h.metrics.redisPublished.Load(),
		RedisReceived:       h.metrics.redisReceived.Load(),
		RedisErrors:         h.metrics.redisErrors.Load(),
		ClientsDisconnected: h.metrics.clientsDisconnected.Load(),
	}
}

// RoomCountRequest for checking room client count.
type RoomCountRequest struct {
	GameID   string
	Response chan<- int
}

// GetRoomClientCount returns the number of clients connected to a specific game room.
// This is a synchronous call that blocks until the count is retrieved.
func (h *Hub) GetRoomClientCount(gameID string) int {
	if gameID == "" || h.shutdown.Load() {
		return 0
	}

	respChan := make(chan int, 1)
	req := RoomCountRequest{GameID: gameID, Response: respChan}

	select {
	case h.roomCountQuery <- req:
		select {
		case result := <-respChan:
			return result
		case <-time.After(200 * time.Millisecond):
			log.Println("⚠️ GetRoomClientCount: timeout waiting for response")
			return 0
		}
	case <-time.After(200 * time.Millisecond):
		log.Println("⚠️ GetRoomClientCount: timeout sending request")
		return 0
	case <-h.done:
		return 0
	}
}

// KickSpectatorRequest for kicking a spectator from a room.
type KickSpectatorRequest struct {
	GameID     string
	PlayerUIDs map[string]bool // UIDs of actual players (not spectators)
	Response   chan<- bool
}

// KickSpectator finds and disconnects a random spectator (non-player) from the room.
// Returns true if a spectator was kicked, false if no spectator found.
func (h *Hub) KickSpectator(gameID string, playerUIDs map[string]bool) bool {
	if gameID == "" || h.shutdown.Load() {
		return false
	}

	respChan := make(chan bool, 1)
	req := KickSpectatorRequest{GameID: gameID, PlayerUIDs: playerUIDs, Response: respChan}

	select {
	case h.kickSpectatorQuery <- req:
		select {
		case result := <-respChan:
			return result
		case <-time.After(500 * time.Millisecond):
			log.Println("⚠️ KickSpectator: timeout waiting for response")
			return false
		}
	case <-time.After(500 * time.Millisecond):
		log.Println("⚠️ KickSpectator: timeout sending request")
		return false
	case <-h.done:
		return false
	}
}

// --- Internal Methods ---

func (h *Hub) handleQuery(req QueryRequest) {
	existing, found := h.uidIndex[req.UID]
	if req.ActiveClient != nil {
		// IsActiveClient: true only when the SAME client pointer is active
		req.Response <- (found && existing == req.ActiveClient)
	} else {
		req.Response <- found
	}
}

func (h *Hub) handleRoomCountQuery(req RoomCountRequest) {
	room, ok := h.rooms[req.GameID]
	if !ok {
		req.Response <- 0
		return
	}
	req.Response <- len(room)
}

func (h *Hub) handleKickSpectator(req KickSpectatorRequest) {
	room, ok := h.rooms[req.GameID]
	if !ok {
		req.Response <- false
		return
	}

	// Find a spectator (client whose UID is NOT in playerUIDs)
	var spectatorToKick *Client
	for client := range room {
		if !req.PlayerUIDs[client.UID] {
			spectatorToKick = client
			break
		}
	}

	if spectatorToKick == nil {
		// No spectator found to kick
		req.Response <- false
		return
	}

	// Kick the spectator
	h.opts.Logger.Printf("👢 Kicking spectator: UID=%s from game=%s", spectatorToKick.UID, req.GameID)
	h.unregisterClient(spectatorToKick)
	req.Response <- true
}

func (h *Hub) registerClient(c *Client) {
	// Check for duplicate UID - close old connection
	if existing, ok := h.uidIndex[c.UID]; ok && existing != c {
		h.opts.Logger.Printf("Replacing existing connection: UID=%s", c.UID)
		h.unregisterClient(existing)
	}

	// Create room if needed
	room, ok := h.rooms[c.GameID]
	if !ok {
		room = make(map[*Client]struct{}, 8)
		h.rooms[c.GameID] = room
		h.metrics.roomsActive.Add(1)
	}

	room[c] = struct{}{}
	h.uidIndex[c.UID] = c
	h.metrics.clientsConnected.Add(1)

	h.opts.Logger.Printf("Client registered: UID=%s GameID=%s (room_size=%d)",
		c.UID, c.GameID, len(room))
}

func (h *Hub) unregisterClient(c *Client) {
	room, ok := h.rooms[c.GameID]
	if !ok {
		return
	}
	if _, exists := room[c]; !exists {
		return
	}

	delete(room, c)
	delete(h.uidIndex, c.UID)
	h.closeClient(c)
	h.metrics.clientsConnected.Add(-1)
	h.metrics.clientsDisconnected.Add(1)

	h.opts.Logger.Printf("Client unregistered: UID=%s GameID=%s", c.UID, c.GameID)

	// Clean up empty room
	if len(room) == 0 {
		delete(h.rooms, c.GameID)
		h.metrics.roomsActive.Add(-1)
		h.opts.Logger.Printf("Room removed: GameID=%s", c.GameID)
	}
}

func (h *Hub) closeClient(c *Client) {
	// Atomic check-and-set prevents double-close
	if !c.closed.CompareAndSwap(false, true) {
		return
	}
	close(c.Send)
	if c.Conn != nil {
		c.Conn.Close()
	}
}

func (h *Hub) handleBroadcast(req BroadcastRequest) {
	room, ok := h.rooms[req.GameID]
	if !ok {
		return
	}

	h.metrics.messagesBroadcast.Add(1)

	// Fast path: targeted message (O(1) via UID index)
	if req.TargetUID != "" {
		if client, ok := h.uidIndex[req.TargetUID]; ok && client.GameID == req.GameID {
			h.sendToClient(client, req.Payload)
		}
		return
	}

	// Broadcast to room
	for client := range room {
		if req.ExcludeUID != "" && client.UID == req.ExcludeUID {
			continue
		}
		h.sendToClient(client, req.Payload)
	}
}

func (h *Hub) sendToClient(c *Client, payload []byte) {
	select {
	case c.Send <- payload:
		// Success
	default:
		// Buffer full - client is slow, disconnect them
		h.metrics.messagesDropped.Add(1)
		h.opts.Logger.Printf("Dropping slow client: UID=%s GameID=%s", c.UID, c.GameID)
		h.unregisterClient(c)
	}
}

func (h *Hub) publishRedis(ctx context.Context, req BroadcastRequest) {
	defer h.wg.Done()

	// Get envelope from pool
	env := h.redisEnvPool.Get().(*redisEnvelope)
	env.Instance = h.instance
	env.GameID = req.GameID
	env.Payload = req.Payload
	env.Exclude = req.ExcludeUID
	env.ToUID = req.TargetUID

	msg, err := json.Marshal(env)

	// Return envelope to pool (clear references to allow GC)
	env.Payload = nil
	h.redisEnvPool.Put(env)

	if err != nil {
		h.metrics.redisErrors.Add(1)
		h.opts.Logger.Printf("Redis marshal error: %v", err)
		return
	}

	// Use context with timeout to prevent hanging
	pubCtx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()

	if err := h.redisCli.Publish(pubCtx, h.opts.RedisChan, msg).Err(); err != nil {
		h.metrics.redisErrors.Add(1)
		h.opts.Logger.Printf("Redis publish error: %v", err)
		return
	}

	h.metrics.redisPublished.Add(1)
}

func (h *Hub) redisSubscriber(ctx context.Context) {
	defer h.wg.Done()

	backoff := 100 * time.Millisecond

	for {
		select {
		case <-ctx.Done():
			return
		default:
		}

		if err := h.runRedisSubscription(ctx); err != nil {
			if ctx.Err() != nil {
				return // Context canceled, clean exit
			}

			h.metrics.redisErrors.Add(1)
			h.opts.Logger.Printf("Redis subscription error: %v (reconnecting in %v)", err, backoff)

			// Exponential backoff with jitter
			select {
			case <-ctx.Done():
				return
			case <-time.After(backoff):
			}

			backoff = min(backoff*2, h.opts.RedisReconnectMax)
			continue
		}

		// Reset backoff on successful subscription
		backoff = 100 * time.Millisecond
	}
}

func (h *Hub) runRedisSubscription(ctx context.Context) error {
	pubsub := h.redisCli.Subscribe(ctx, h.opts.RedisChan)
	defer pubsub.Close()

	// Wait for subscription confirmation
	if _, err := pubsub.Receive(ctx); err != nil {
		return err
	}

	h.opts.Logger.Println("Redis subscriber connected")

	ch := pubsub.Channel()
	for {
		select {
		case <-ctx.Done():
			return nil

		case msg, ok := <-ch:
			if !ok {
				return nil // Channel closed
			}
			h.handleRedisMessage(msg)
		}
	}
}

func (h *Hub) handleRedisMessage(msg *redis.Message) {
	var env redisEnvelope
	if err := json.Unmarshal([]byte(msg.Payload), &env); err != nil {
		h.metrics.redisErrors.Add(1)
		h.opts.Logger.Printf("Redis unmarshal error: %v", err)
		return
	}

	// Ignore messages from self
	if env.Instance == h.instance {
		return
	}

	h.metrics.redisReceived.Add(1)

	// Forward to local broadcast (non-blocking)
	select {
	case h.broadcast <- BroadcastRequest{
		GameID:     env.GameID,
		Payload:    env.Payload,
		ExcludeUID: env.Exclude,
		TargetUID:  env.ToUID,
	}:
	default:
		h.metrics.messagesDropped.Add(1)
		h.opts.Logger.Println("Redis message dropped: broadcast channel full")
	}
}
