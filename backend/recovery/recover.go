// Package recovery provides panic recovery for production crash protection.
// Use defer recovery.RecoverPanic() at the start of every goroutine so a panic
// in one goroutine does not kill the entire process. This package has no
// dependencies on hub or helpers to avoid import cycles.

package recovery

import (
	"log"
	"runtime/debug"
)

// RecoverPanic recovers from a panic in the current goroutine, logs it with
// stack trace, and prevents process exit. Call it as defer recovery.RecoverPanic() at
// the top of any goroutine. Safe to call from non-panicking goroutines (no-op).
func RecoverPanic() {
	if r := recover(); r != nil {
		stack := debug.Stack()
		log.Printf("[CRASH PROTECTION] panic recovered: %v\nStack Trace:\n%s", r, stack)
	}
}

// RecoverPanicWithLabel is like RecoverPanic but logs an optional label (e.g. "BotBrain", "Hub")
// for easier log filtering. Use: defer recovery.RecoverPanicWithLabel("BotBrain")()
// debug.Stack() is the "black box" recorder for your crash—without it you know it crashed but not where.
func RecoverPanicWithLabel(label string) func() {
	return func() {
		if r := recover(); r != nil {
			stack := debug.Stack()
			log.Printf("[CRASH PROTECTION] %s: %v\nStack Trace:\n%s", label, r, stack)
		}
	}
}
