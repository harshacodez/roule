package helpers

import (
	"context"
	"log"
	"strings"

	"roule/config"
)

// freeTokenAliases maps any accepted input to canonical slug (matches frontend).
var freeTokenAliases = map[string]string{
	"pawn":         "pawn",
	"checker":      "checker",
	"poker":        "poker",
	"location-pin": "location-pin",
	"locationpin":  "location-pin",
	"location_pin": "location-pin",
}

// PremiumTokenSlugs maps token slug -> Firestore purchase productId (roule-payments products[].name).
var PremiumTokenSlugs = map[string]string{
	"robot":      "Robot",
	"star":       "Star",
	"donut":      "Donut",
	"watermelon": "Watermelon",
	"rocket":     "Rocket",
	"car":        "Car",
	"ship":       "Ship",
	"bee":        "Bee",
	"duck":       "Duck",
}

// IsFreeTokenSlug reports whether the token is free for everyone.
func IsFreeTokenSlug(slug string) bool {
	_, ok := freeTokenAliases[strings.ToLower(strings.TrimSpace(slug))]
	return ok
}

// PremiumTokenProduct returns the catalog product name for a premium slug, if any.
func PremiumTokenProduct(slug string) (productName string, ok bool) {
	name, ok := PremiumTokenSlugs[strings.ToLower(strings.TrimSpace(slug))]
	return name, ok
}

// UserOwnsPremiumToken checks Firestore purchases for productType "token" and the given product name.
func UserOwnsPremiumToken(ctx context.Context, uid, productName string) (bool, error) {
	fs := config.GetFirestoreClient()
	if fs == nil {
		return true, nil
	}
	doc, err := fs.Collection("purchases").Doc(uid).Get(ctx)
	if err != nil {
		return false, err
	}
	if !doc.Exists() {
		return false, nil
	}
	var purchasesData struct {
		Purchases []struct {
			ProductID   string `firestore:"productId"`
			ProductType string `firestore:"productType"`
		} `firestore:"purchases"`
	}
	if err := doc.DataTo(&purchasesData); err != nil {
		return false, err
	}
	for _, p := range purchasesData.Purchases {
		if p.ProductType == "token" && strings.EqualFold(p.ProductID, productName) {
			return true, nil
		}
	}
	return false, nil
}

// ResolvePlayerToken validates token ownership. customization=true returns an error if premium is not owned;
// join flow falls back to "pawn" instead.
func ResolvePlayerToken(ctx context.Context, uid, raw string, customization bool) (string, error) {
	t := strings.TrimSpace(raw)
	if t == "" {
		return "pawn", nil
	}
	tl := strings.ToLower(t)
	if canon, ok := freeTokenAliases[tl]; ok {
		return canon, nil
	}
	prod, premium := PremiumTokenSlugs[tl]
	if !premium {
		return t, nil
	}
	owns, err := UserOwnsPremiumToken(ctx, uid, prod)
	if err != nil {
		if customization {
			return "", err
		}
		log.Printf("[playerToken] Firestore purchases check failed for uid=%s: %v", uid, err)
		return "pawn", nil
	}
	if owns {
		return tl, nil
	}
	if customization {
		return "", &PremiumTokenLockedError{Slug: tl}
	}
	return "pawn", nil
}

// PremiumTokenLockedError is returned when a user selects a premium token they do not own.
type PremiumTokenLockedError struct {
	Slug string
}

func (e *PremiumTokenLockedError) Error() string {
	return "premium token not owned"
}
