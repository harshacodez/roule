package metrics

import (
	"context"
	"fmt"
	"io"
	"log"
	"strconv"
	"time"

	"roule/config"
	pb "roule/proto"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/common/expfmt"
	"github.com/redis/go-redis/v9"
)

const (
	// Keyspace for Redis-backed idempotency + active tracking.
	activeGamesSetKey = "metrics:active_games"
	lobbiesSetKey     = "metrics:active_lobbies"
	startedAtKey      = "metrics:game_started_at:"
	startedOnceKey    = "metrics:started_once:"
	playedOnceKey     = "metrics:played_once:"
	terminatedOnceKey = "metrics:terminated_once:"
)

var (
	registry = prometheus.NewRegistry()

	gamesStartedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_games_started_total",
			Help: "Total number of games that reached DidStart=true.",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gamesPlayedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_games_played_total",
			Help: "Total number of games that completed (DidEnd=true).",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gamesCreatedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_games_created_total",
			Help: "Total number of new games created (not matched from existing lobbies).",
		},
		[]string{"game_type", "mode", "visibility"},
	)

	gamesMatchedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_games_matched_total",
			Help: "Total number of times CreateGame returned an existing lobby for matchmaking.",
		},
		[]string{"game_type", "mode", "visibility"},
	)

	gameStartAttemptsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_start_attempts_total",
			Help: "Total number of START_GAME_REQUEST attempts.",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gameStartFailedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_start_failed_total",
			Help: "Total number of START_GAME_REQUEST failures (reason).",
		},
		[]string{"game_type", "mode", "visibility", "human_players", "reason"},
	)

	gamesJoinAttemptsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_join_attempts_total",
			Help: "Total number of JOIN_GAME_REQUEST attempts.",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gamesJoinFailedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_join_failed_total",
			Help: "Total number of JOIN_GAME_REQUEST failures (reason).",
		},
		[]string{"game_type", "mode", "visibility", "human_players", "reason"},
	)

	gamesJoinSuccessTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_join_success_total",
			Help: "Total number of successful JOIN_GAME_REQUESTs.",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gamesLeaveAttemptsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_leave_attempts_total",
			Help: "Total number of LEAVE_LOBBY_REQUEST attempts before game start.",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gamesLeaveFailedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_leave_failed_total",
			Help: "Total number of LEAVE_LOBBY_REQUEST failures (reason).",
		},
		[]string{"game_type", "mode", "visibility", "human_players", "reason"},
	)

	gamesLeaveSuccessTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_game_leave_success_total",
			Help: "Total number of successful LEAVE_LOBBY_REQUESTs.",
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	gamesTerminatedTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "roule_games_terminated_total",
			Help: "Total number of games removed/terminated without DidEnd=true.",
		},
		[]string{"game_type", "mode", "visibility", "human_players", "reason"},
	)

	gameDurationSeconds = prometheus.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "roule_game_duration_seconds",
			Help:    "Game duration (seconds) from DidStart until DidEnd.",
			Buckets: []float64{30, 60, 120, 180, 300, 600, 900, 1800, 3600, 7200, 14400, 28800, 57600},
		},
		[]string{"game_type", "mode", "visibility", "human_players"},
	)

	activeGamesGauge = prometheus.NewGaugeFunc(
		prometheus.GaugeOpts{
			Name: "roule_active_games",
			Help: "Number of games currently marked active (DidStart=true and not yet DidEnd=true). Equivalent to 'playing games'.",
		},
		func() float64 {
			cli := redisClient()
			if cli == nil {
				return 0
			}
			v, err := cli.SCard(context.Background(), activeGamesSetKey).Result()
			if err != nil {
				return 0
			}
			return float64(v)
		},
	)

	lobbyGamesGauge = prometheus.NewGaugeFunc(
		prometheus.GaugeOpts{
			Name: "roule_lobby_games",
			Help: "Number of games currently in lobby (created/joinable) as tracked by Redis lifecycle set.",
		},
		func() float64 {
			cli := redisClient()
			if cli == nil {
				return 0
			}
			v, err := cli.SCard(context.Background(), lobbiesSetKey).Result()
			if err != nil {
				return 0
			}
			return float64(v)
		},
	)

	playingGamesGauge = prometheus.NewGaugeFunc(
		prometheus.GaugeOpts{
			Name: "roule_playing_games",
			Help: "Alias for roule_active_games (playing games = started but not ended).",
		},
		func() float64 {
			cli := redisClient()
			if cli == nil {
				return 0
			}
			v, err := cli.SCard(context.Background(), activeGamesSetKey).Result()
			if err != nil {
				return 0
			}
			return float64(v)
		},
	)

	redisCli *redis.Client
)

func redisClient() *redis.Client {
	return redisCli
}

// Init initializes metrics collectors and wires them to the given Redis client.
// Call once from main().
func Init() {
	redisCli = config.GetRedisClient()

	// Register collectors to our private registry so /metrics only exposes our metrics.
	registry.MustRegister(
		gamesStartedTotal,
		gamesPlayedTotal,
		gamesCreatedTotal,
		gamesMatchedTotal,
		gameStartAttemptsTotal,
		gameStartFailedTotal,
		gamesJoinAttemptsTotal,
		gamesJoinFailedTotal,
		gamesJoinSuccessTotal,
		gamesLeaveAttemptsTotal,
		gamesLeaveFailedTotal,
		gamesLeaveSuccessTotal,
		gamesTerminatedTotal,
		gameDurationSeconds,
		activeGamesGauge,
		lobbyGamesGauge,
		playingGamesGauge,
	)
}

// WritePrometheusMetrics writes metrics in Prometheus text format.
func WritePrometheusMetrics(w io.Writer) error {
	mfs, err := registry.Gather()
	if err != nil {
		return err
	}

	enc := expfmt.NewEncoder(w, expfmt.FmtText)
	for _, mf := range mfs {
		if err := enc.Encode(mf); err != nil {
			return err
		}
	}
	return nil
}

func deriveLabels(gameInfo *pb.GameInfo, respectHumanZeroAsBot bool) (gameType, mode, visibility, humanPlayers string) {
	if gameInfo == nil {
		return "unknown", "unknown", "unknown", "0"
	}

	gameType = gameInfo.GetGameType()
	if gameType == "" {
		gameType = "unknown"
	}

	humanCount := 0
	for _, p := range gameInfo.GetPlayers() {
		if !p.GetIsBot() {
			humanCount++
		}
	}

	// "mode" is about bot-mode gameplay mode.
	if gameInfo.GetIsBotMode() {
		mode = "bot"
	} else {
		mode = "human"
	}

	// "visibility" matches your Firestore logic in helpers.SaveGameResult when respectHumanZeroAsBot=true.
	if gameInfo.GetIsBotMode() || (respectHumanZeroAsBot && humanCount == 0) {
		visibility = "bot"
	} else if gameInfo.GetIsPrivate() {
		visibility = "private"
	} else {
		visibility = "public"
	}

	humanPlayers = strconv.Itoa(humanCount)
	return
}

func deriveLobbyLabels(gameInfo *pb.GameInfo) (gameType, mode, visibility, humanPlayers string) {
	// For lobbies / pre-game stages, the player list can be empty (game created),
	// so we MUST NOT treat humanCount==0 as "bot" because that would misclassify
	// public/private lobbies with no one joined yet.
	if gameInfo == nil {
		return "unknown", "unknown", "unknown", "unknown"
	}

	gameType = gameInfo.GetGameType()
	if gameType == "" {
		gameType = "unknown"
	}

	if gameInfo.GetIsBotMode() {
		mode = "bot"
		visibility = "bot"
	} else {
		mode = "human"
		if gameInfo.GetIsPrivate() {
			visibility = "private"
		} else {
			visibility = "public"
		}
	}

	if len(gameInfo.GetPlayers()) == 0 {
		humanPlayers = "unknown"
	} else {
		humanCount := 0
		for _, p := range gameInfo.GetPlayers() {
			if !p.GetIsBot() {
				humanCount++
			}
		}
		humanPlayers = strconv.Itoa(humanCount)
	}
	return
}

func int64Seconds(t time.Time) int64 {
	return t.Unix()
}

// RecordGameCreated marks a game as a lobby (not started yet) and increments creation/matchmaking counters.
func RecordGameCreated(ctx context.Context, gameId string, gameInfo *pb.GameInfo, createdFromNew bool) {
	if gameId == "" || gameInfo == nil {
		return
	}
	cli := redisClient()
	if cli == nil {
		return
	}

	gameType, mode, visibility, _ := deriveLobbyLabels(gameInfo)
	if createdFromNew {
		gamesCreatedTotal.WithLabelValues(gameType, mode, visibility).Inc()
	} else {
		gamesMatchedTotal.WithLabelValues(gameType, mode, visibility).Inc()
	}

	// Mark as joinable lobby.
	_ = cli.SAdd(ctx, lobbiesSetKey, gameId).Err()
}

// RecordGameStartAttempt records a START_GAME_REQUEST attempt (success counter happens only on DidStart).
func RecordGameStartAttempt(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	cli := redisClient()
	if cli == nil {
		return
	}

	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)
	gameStartAttemptsTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()
}

// RecordGameStartFailed records why a START_GAME_REQUEST failed.
func RecordGameStartFailed(ctx context.Context, gameId string, gameInfo *pb.GameInfo, reason string) {
	if gameId == "" || gameInfo == nil {
		return
	}
	if reason == "" {
		reason = "unknown"
	}

	// If game hasn't started yet, use lobby semantics for visibility.
	respectHumanZeroAsBot := gameInfo.GetDidStart()
	if !respectHumanZeroAsBot {
		// Pre-game stages: visibility should follow bot/public/private.
		gameType, mode, visibility, humanPlayers := deriveLobbyLabels(gameInfo)
		gameStartFailedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers, reason).Inc()
		return
	}

	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)
	gameStartFailedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers, reason).Inc()
}

func RecordGameJoinAttempt(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)
	gamesJoinAttemptsTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()
}

func RecordGameJoinFailed(ctx context.Context, gameId string, gameInfo *pb.GameInfo, reason string) {
	if gameId == "" || gameInfo == nil {
		return
	}
	if reason == "" {
		reason = "unknown"
	}
	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)
	gamesJoinFailedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers, reason).Inc()
}

func RecordGameJoinSuccess(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)
	gamesJoinSuccessTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()
}

func RecordGameLeaveAttempt(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, !gameInfo.GetDidStart())
	// Leave requests only make sense pre-start; for lobby visibility, use deriveLobbyLabels semantics.
	if !gameInfo.GetDidStart() {
		gameType, mode, visibility, humanPlayers = deriveLobbyLabels(gameInfo)
	}
	gamesLeaveAttemptsTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()
}

func RecordGameLeaveFailed(ctx context.Context, gameId string, gameInfo *pb.GameInfo, reason string) {
	if gameId == "" || gameInfo == nil {
		return
	}
	if reason == "" {
		reason = "unknown"
	}
	gameType, mode, visibility, humanPlayers := deriveLobbyLabels(gameInfo)
	gamesLeaveFailedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers, reason).Inc()
}

func RecordGameLeaveSuccess(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	gameType, mode, visibility, humanPlayers := deriveLobbyLabels(gameInfo)
	gamesLeaveSuccessTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()
}

// RecordGameStarted marks a game as active and increments started counters.
// It is safe to call multiple times; Redis idempotency prevents double counts.
func RecordGameStarted(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	cli := redisClient()
	if cli == nil {
		return
	}

	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)

	ttl := 7 * 24 * time.Hour
	startedOnce := startedOnceKey + gameId
	ok, err := cli.SetNX(ctx, startedOnce, "1", ttl).Result()
	if err != nil {
		log.Printf("[metrics] SetNX startedOnce failed for game=%s: %v", gameId, err)
		// Continue without idempotency.
		ok = true
	}

	if ok {
		// Store startedAt for duration calculation.
		_ = cli.SetNX(ctx, startedAtKey+gameId, strconv.FormatInt(int64Seconds(time.Now()), 10), ttl).Err()
		gamesStartedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()
	}

	// Even if already started once, ensure active tracking is present.
	_ = cli.SAdd(ctx, activeGamesSetKey, gameId).Err()
	// Transition from lobby -> playing.
	_ = cli.SRem(ctx, lobbiesSetKey, gameId).Err()
}

// RecordGameEnded records game completion metrics and removes the game from the active set.
// Idempotency ensures counters/histograms observe only once per gameId.
func RecordGameEnded(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameId == "" || gameInfo == nil {
		return
	}
	if !gameInfo.GetDidEnd() {
		return
	}

	cli := redisClient()
	if cli == nil {
		return
	}

	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)

	ttl := 30 * 24 * time.Hour
	playedOnce := playedOnceKey + gameId
	ok, err := cli.SetNX(ctx, playedOnce, "1", ttl).Result()
	if err != nil {
		log.Printf("[metrics] SetNX playedOnce failed for game=%s: %v", gameId, err)
		ok = true
	}

	// Read startedAt before we delete it (duration histogram depends on this).
	startedAtRaw, _ := cli.Get(ctx, startedAtKey+gameId).Result()

	// Always remove from active set on end (even if this is a duplicate call).
	_ = cli.SRem(ctx, activeGamesSetKey, gameId).Err()
	_ = cli.SRem(ctx, lobbiesSetKey, gameId).Err()
	_ = cli.Del(ctx, startedAtKey+gameId).Err()

	if !ok {
		return
	}

	gamesPlayedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers).Inc()

	// Duration observation.
	if startedAtRaw != "" {
		startedAtUnix, parseErr := strconv.ParseInt(startedAtRaw, 10, 64)
		if parseErr == nil {
			duration := time.Since(time.Unix(startedAtUnix, 0)).Seconds()
			if duration >= 0 {
				gameDurationSeconds.WithLabelValues(gameType, mode, visibility, humanPlayers).Observe(duration)
			}
		}
	}
}

// RecordGameTermination records games that are removed without DidEnd=true.
// It also removes the game from active tracking.
func RecordGameTermination(ctx context.Context, gameId string, gameInfo *pb.GameInfo, reason string) {
	if gameId == "" || gameInfo == nil {
		return
	}
	if gameInfo.GetDidEnd() {
		// Completed games should be counted by RecordGameEnded; do not double count as terminated.
		_ = redisClient().SRem(ctx, activeGamesSetKey, gameId).Err()
		_ = redisClient().SRem(ctx, lobbiesSetKey, gameId).Err()
		_ = redisClient().Del(ctx, startedAtKey+gameId).Err()
		return
	}

	if reason == "" {
		reason = "unknown"
	}

	cli := redisClient()
	if cli == nil {
		return
	}

	// If game never started, classify visibility as bot/public/private without "humanCount==0 => bot" rule.
	respectHumanZeroAsBot := gameInfo.GetDidStart()
	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, respectHumanZeroAsBot)
	if !respectHumanZeroAsBot {
		gameType, mode, visibility, humanPlayers = deriveLobbyLabels(gameInfo)
	}

	ttl := 30 * 24 * time.Hour
	terminatedOnce := terminatedOnceKey + gameId
	ok, err := cli.SetNX(ctx, terminatedOnce, "1", ttl).Result()
	if err != nil {
		log.Printf("[metrics] SetNX terminatedOnce failed for game=%s: %v", gameId, err)
		ok = true
	}

	// Ensure the game is no longer treated active.
	_ = cli.SRem(ctx, activeGamesSetKey, gameId).Err()
	_ = cli.SRem(ctx, lobbiesSetKey, gameId).Err()
	_ = cli.Del(ctx, startedAtKey+gameId).Err()

	if !ok {
		return
	}

	gamesTerminatedTotal.WithLabelValues(gameType, mode, visibility, humanPlayers, reason).Inc()
}

// Debug helper used in tests or local debugging.
func LabelsToString(gameInfo *pb.GameInfo) string {
	gameType, mode, visibility, humanPlayers := deriveLabels(gameInfo, true)
	return fmt.Sprintf("type=%s mode=%s visibility=%s humans=%s", gameType, mode, visibility, humanPlayers)
}
