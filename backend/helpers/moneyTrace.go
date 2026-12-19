// Package helpers: moneyTrace provides dev-only CSV logging of every money/property
// transaction in Monopoly for debugging sync discrepancies between frontend and backend.
// Format matches frontend: timestamp, reason, game_id, player names+balances+owns, amount, from, to, property, details, summary.
// Only active when MONEY_TRACE_CSV=1. Do not set in production.

package helpers

import (
	"encoding/csv"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	pb "roule/proto"
)

const (
	moneyTraceDir = "tmp/money_trace"
)

var (
	moneyTraceEnabled   bool
	moneyTraceInitOnce  sync.Once
	moneyTraceFileMutex = make(map[string]*sync.Mutex)
	moneyTraceMapMu     sync.Mutex
)

func initMoneyTrace() {
	moneyTraceEnabled = os.Getenv("MONEY_TRACE_CSV") == "1"
}

// MoneyTraceEnabled returns true only when MONEY_TRACE_CSV=1 (dev/debug use).
func MoneyTraceEnabled() bool {
	moneyTraceInitOnce.Do(initMoneyTrace)
	return moneyTraceEnabled
}

func mutexForGame(gameId string) *sync.Mutex {
	moneyTraceMapMu.Lock()
	defer moneyTraceMapMu.Unlock()
	if moneyTraceFileMutex[gameId] == nil {
		moneyTraceFileMutex[gameId] = &sync.Mutex{}
	}
	return moneyTraceFileMutex[gameId]
}

// MoneyTraceLogParams holds optional details for a transaction log row.
type MoneyTraceLogParams struct {
	Amount        *int32
	FromUid       string
	ToUid         string
	PropertyIndex *int32
	PropertyName  string
	Details       string
}

// LogMoneyTransaction writes one row to gameId.csv with current balances and owns.
// CSV format matches frontend: timestamp, reason, game_id, player_N_name, player_N_balance, player_N_owns, amount, from, to, property, details, summary.
// Call only when MoneyTraceEnabled() is true. Safe to call from any goroutine.
func LogMoneyTransaction(gameId string, reason string, gameInfo *pb.GameInfo, params *MoneyTraceLogParams) {
	if !MoneyTraceEnabled() || gameId == "" || gameInfo == nil {
		return
	}
	mu := mutexForGame(gameId)
	mu.Lock()
	defer mu.Unlock()

	dir := moneyTraceDir
	if err := os.MkdirAll(dir, 0755); err != nil {
		return
	}
	fpath := filepath.Join(dir, gameId+".csv")
	writeHeader := false
	if _, err := os.Stat(fpath); os.IsNotExist(err) {
		writeHeader = true
	}
	f, err := os.OpenFile(fpath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		return
	}
	defer f.Close()

	w := csv.NewWriter(f)
	defer w.Flush()

	playerName := func(uid string) string {
		if uid == "" {
			return ""
		}
		for _, p := range gameInfo.Players {
			if p.GetUid() == uid {
				n := p.GetName()
				if n != "" {
					return n
				}
				if len(uid) >= 8 {
					return uid[:8]
				}
				return uid
			}
		}
		if len(uid) >= 8 {
			return uid[:8]
		}
		return uid
	}

	if writeHeader {
		header := []string{"timestamp", "reason", "game_id"}
		for i := range gameInfo.Players {
			header = append(header,
				fmt.Sprintf("player_%d_name", i),
				fmt.Sprintf("player_%d_balance", i),
				fmt.Sprintf("player_%d_owns", i),
			)
		}
		header = append(header, "amount", "from", "to", "property", "details", "summary")
		_ = w.Write(header)
	}

	amount := ""
	fromUid := ""
	toUid := ""
	propIdx := ""
	propName := ""
	details := ""
	if params != nil {
		if params.Amount != nil {
			amount = strconv.Itoa(int(*params.Amount))
		}
		fromUid = params.FromUid
		toUid = params.ToUid
		if params.PropertyIndex != nil {
			propIdx = strconv.Itoa(int(*params.PropertyIndex))
		}
		propName = params.PropertyName
		details = params.Details
	}

	fromName := playerName(fromUid)
	toName := playerName(toUid)
	if fromName == "" && fromUid != "" {
		fromName = fromUid
	}
	if toName == "" && toUid != "" {
		toName = toUid
	}

	propertyCell := ""
	if propName != "" && propIdx != "" {
		propertyCell = propName + " #" + propIdx
	} else if propName != "" {
		propertyCell = propName
	} else if propIdx != "" {
		propertyCell = "#" + propIdx
	}

	row := []string{
		time.Now().UTC().Format(time.RFC3339Nano),
		reason,
		gameId,
	}
	for _, p := range gameInfo.Players {
		name := playerName(p.GetUid())
		row = append(row, name)
		bal := ""
		if p.Money != nil {
			bal = strconv.Itoa(int(*p.Money))
		}
		row = append(row, bal)
		ownsStr := ""
		if len(p.Owns) > 0 {
			parts := make([]string, len(p.Owns))
			for i, o := range p.Owns {
				parts[i] = strconv.Itoa(int(o))
			}
			ownsStr = strings.Join(parts, "|")
		}
		row = append(row, ownsStr)
	}

	// Balances string for summary
	balanceParts := make([]string, 0, len(gameInfo.Players))
	for _, p := range gameInfo.Players {
		n := playerName(p.GetUid())
		bal := ""
		if p.Money != nil {
			bal = strconv.Itoa(int(*p.Money))
		}
		if n != "" || bal != "" {
			balanceParts = append(balanceParts, strings.TrimSpace(n+" "+bal))
		}
	}
	balancesStr := strings.Join(balanceParts, ", ")

	var summary string
	amtAbs := amount
	if amount != "" {
		if n, err := strconv.ParseInt(amount, 10, 64); err == nil && n < 0 {
			amtAbs = strconv.FormatInt(-n, 10)
		}
	}
	switch reason {
	case "BUY_PROPERTY":
		displayProp := propName
		if displayProp == "" {
			displayProp = propertyCell
		}
		if fromName != "" && amtAbs != "" && (displayProp != "") {
			summary = fmt.Sprintf("%s bought %s for $%s. Balances: %s", fromName, displayProp, amtAbs, balancesStr)
		} else {
			summary = reason
		}
	case "MULTI_PLAYER_MONEY_UPDATE":
		summary = "Balances: " + balancesStr
	default:
		if amount != "" && (fromName != "" || toName != "") {
			summary = fmt.Sprintf("%s: %s → %s $%s. %s", reason, fromName, toName, amount, balancesStr)
		} else if balancesStr != "" {
			summary = reason + ". Balances: " + balancesStr
		} else {
			summary = reason
		}
	}

	row = append(row, amount, fromName, toName, propertyCell, details, summary)
	_ = w.Write(row)
}

// LogMoneyTransactionSimple is a convenience when you only need reason and gameInfo.
func LogMoneyTransactionSimple(gameId string, reason string, gameInfo *pb.GameInfo) {
	LogMoneyTransaction(gameId, reason, gameInfo, nil)
}
