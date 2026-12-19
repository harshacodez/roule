package helpers

import (
	"crypto/rand"
	"time"
	"unsafe"
)

const (
	// Base62 Alphabet
	alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
	// Bitmask (63 = 00111111 binary)
	letterIdxMask = 1<<6 - 1
)

// GenerateID creates a random ID of length n.
// NO database checks. NO retries.
// relies on Time + Entropy mixing for uniqueness.
func RandomAlphaNum(n int) (string, error) {
	// 1. Calculate buffer size
	// Base62 accepts 62/64 values (~96% acceptance).
	// We read slightly more bytes (1.2x) to virtually guarantee
	// we fill the string in a single system call.
	bufSize := n + (n / 4) + 1
	src := make([]byte, bufSize)

	// 2. Single System Call (The only expensive part)
	if _, err := rand.Read(src); err != nil {
		return "", err
	}

	// 3. Get Nanosecond Timestamp (The "Salt")
	// We allow the time to influence the random bytes via XOR
	ts := uint64(time.Now().UnixNano())

	// We treat the result buffer as the destination to avoid extra allocation
	// Note: We are overwriting the 'src' buffer to save memory.
	// 'writeIdx' is where we are building the string.
	// 'readIdx' is where we are reading random bytes from.
	writeIdx := 0
	readIdx := 0

	for writeIdx < n {
		// Rare case: If we rejected too many bytes, refill entropy
		if readIdx >= len(src) {
			if _, err := rand.Read(src); err != nil {
				return "", err
			}
			readIdx = 0
		}

		// 4. THE MAGIC: XOR Mix
		// We mix the random byte with the Timestamp.
		// We shift the timestamp based on the index to spread the entropy.
		// This effectively "hashes" time into the randomness for free.
		timeByte := byte(ts >> (readIdx % 8 * 8))
		val := src[readIdx] ^ timeByte
		readIdx++

		// Mask to get 0-63
		idx := int(val & letterIdxMask)

		// 5. Rejection Sampling (Base62)
		// We only reject 62 and 63. This prevents bias.
		if idx < len(alphabet) {
			src[writeIdx] = alphabet[idx]
			writeIdx++
		}
	}

	// 6. Zero-Allocation Return
	// We slice the buffer to length n and cast to string
	return unsafe.String(unsafe.SliceData(src), n), nil
}
