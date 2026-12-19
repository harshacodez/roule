// hub/singleton.go

package hub

import (
	"context"
	"log"
	"os/signal"
	"syscall"
)

var globalHub *Hub

// InitHub creates and runs the single global hub instance.
// It should be called once from your main() function.
// It handles its own graceful shutdown.
func InitHub(opts Options) {
	if globalHub != nil {
		return // Already initialized
	}

	// Create the hub
	globalHub = New(opts)

	// Create a context that gets canceled on OS signals
	ctx, cancel := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)

	// Run the hub in the background. It will stop when the context is canceled.
	// No recovery here: if the Hub panics, we let the process crash so Systemd/Docker
	// restarts the app and clears any corrupted state (zombie goroutine risk).
	go func() {
		globalHub.Run(ctx)
		// When Run() finishes, cancel the context to signal shutdown is complete
		cancel()
	}()
}

// GetHub returns the single, globally accessible hub instance.
func GetHub() *Hub {
	if globalHub == nil {
		log.Fatal("Hub not initialized. Call hub.InitHub() in main.")
	}
	return globalHub
}
