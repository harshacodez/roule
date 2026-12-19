package helpers

import (
	"crypto/rand"
	"fmt"
	"math/big"
)

// RandomHexColor generates a random hex color string (e.g., "#FF0000")
func RandomHexColor() string {
	n, _ := rand.Int(rand.Reader, big.NewInt(16777215))
	return fmt.Sprintf("#%06X", n)
}
