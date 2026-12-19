package data

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math"
	"math/rand"
	"roule/config"
	pb "roule/proto"
	"sync"
	"time"

	"github.com/thoas/go-funk"
)

type MonopolyCard struct {
	Name    string
	Icon    string
	Price   int
	Subtype string //optional
}

type DirectionCards struct {
	Direction string
	Cards     []MonopolyCard
}

type MonopolyTheme struct {
	Name           string
	DirectionCards []DirectionCards
}

// Default Monopoly Theme (converted from TS)
var DefaultMonopolyTheme = MonopolyTheme{
	Name: "default",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Joburg", "ZA", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Cape Town", "ZA", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Sao Paulo", "BR", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Salvador", "BR", 100, "city"},
				{"Rio", "BR", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Chennai", "IN", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Mumbai", "IN", 140, "city"},
				{"Delhi", "IN", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Brisbane", "AU", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Melbourne", "AU", 180, "city"},
				{"Sydney", "AU", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Munich", "DE", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Frankfurt", "DE", 220, "city"},
				{"Berlin", "DE", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"Kyoto", "JP", 260, "city"},
				{"Osaka", "JP", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Tokyo", "JP", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Shenzhen", "CN", 300, "city"},
				{"Beijing", "CN", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Shanghai", "CN", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Los Angeles", "US", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"New York", "US", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var AncientMonopolyTheme = MonopolyTheme{
	Name: "ancient",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Cusco", "inca", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Machu Picchu", "inca", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Tikal", "maya", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Palenque", "maya", 100, "city"},
				{"Chichen Itza", "maya", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Nineveh", "mesopotamia", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Uruk", "mesopotamia", 140, "city"},
				{"Babylon", "mesopotamia", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Taxila", "mauryan", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Nalanda", "mauryan", 180, "city"},
				{"Ujjain", "mauryan", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Chang'an", "han", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Luoyang", "han", 220, "city"},
				{"Nanjing", "han", 240, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Ravenna", "roman", 260, "city"},
				{"Pompeii", "roman", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Rome", "roman", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Memphis", "egyptian", 300, "city"},
				{"Thebes", "egyptian", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Giza", "egyptian", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Sparta", "greek", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"Athens", "greek", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var SpaceMonopolyTheme = MonopolyTheme{
	Name: "space",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"The Moon", "satellites", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Ganymede", "satellites", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"The Earth", "inner_planets", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Venus", "inner_planets", 100, "city"},
				{"Mars", "inner_planets", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Jupiter", "outer_planets", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Saturn", "outer_planets", 140, "city"},
				{"Neptune", "outer_planets", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"The Sun", "stars", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Alpha Centauri", "stars", 180, "city"},
				{"Sirius", "stars", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Pleiades", "star_clusters", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Hercules", "star_clusters", 220, "city"},
				{"Omega Centauri", "star_clusters", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"M87", "black_holes", 260, "city"},
				{"TON 618", "black_holes", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Phoenix A*", "black_holes", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Crab Nebula", "nebulae", 300, "city"},
				{"Eagle Nebula", "nebulae", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Orion Nebula", "nebulae", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Andromeda", "galaxies", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"Milky Way", "galaxies", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var NatureMonopolyTheme = MonopolyTheme{
	Name: "nature",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Black Forest", "forests", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Amazon Forest", "forests", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Copper Canyon", "canyons", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Antelope Canyon", "canyons", 100, "city"},
				{"Grand Canyon", "canyons", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Gobi Desert", "deserts", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Arabian Desert", "deserts", 140, "city"},
				{"Sahara Desert", "deserts", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Etna", "volcanoes", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"St. Helens", "volcanoes", 180, "city"},
				{"Vesuvius", "volcanoes", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Angel Falls", "waterfalls", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Victoria Falls", "waterfalls", 220, "city"},
				{"Niagara Falls", "waterfalls", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"Maldives", "islands", 260, "city"},
				{"Bear Valley", "wildlife", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Hawaii", "islands", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Indian Ocean", "oceans", 300, "city"},
				{"Atlantic Ocean", "oceans", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Pacific Ocean", "oceans", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Fuji", "mountains", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"Mount Everest", "mountains", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var EuropeanMonopolyTheme = MonopolyTheme{
	Name: "european",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Gothenburg", "SE", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Stockholm", "SE", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Poznań", "PL", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Kraków", "PL", 100, "city"},
				{"Warsaw", "PL", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Valencia", "ES", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Barcelona", "ES", 140, "city"},
				{"Madrid", "ES", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Naples", "IT", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Milan", "IT", 180, "city"},
				{"Rome", "IT", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Basel", "CH", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Geneva", "CH", 220, "city"},
				{"Zurich", "CH", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"Liverpool", "GB", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Manchester", "GB", 150, "city"},
				{"London", "GB", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Munich", "DE", 300, "city"},
				{"Hamburg", "DE", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Berlin", "DE", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Lyon", "FR", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"Paris", "FR", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var AmericanMonopolyTheme = MonopolyTheme{
	Name: "american",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Santiago", "CL", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Puente Alto", "CL", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Cali", "CO", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Medellín", "CO", 100, "city"},
				{"Bogotá", "CO", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Rosario", "AR", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Cordoba", "AR", 140, "city"},
				{"Buenos Aires", "AR", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Trujillo", "PE", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Arequipa", "PE", 180, "city"},
				{"Lima", "PE", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Puebla", "MX", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Mexico City", "MX", 220, "city"},
				{"Guadalajara", "MX", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"Sao Paulo", "BR", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Rio", "BR", 150, "city"},
				{"Brasilia", "BR", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Vancouver", "CA", 300, "city"},
				{"Montreal", "CA", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Toronto", "CA", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Los Angeles", "US", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"New York", "US", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var AfricanMonopolyTheme = MonopolyTheme{
	Name: "african",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Accra", "GH", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Kumasi", "GH", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Mekele", "ET", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Dire Dawa", "ET", 100, "city"},
				{"Addis Ababa", "ET", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Nakuru", "KE", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Mombasa", "KE", 140, "city"},
				{"Nairobi", "KE", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Fes", "MA", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Rabat", "MA", 180, "city"},
				{"Casablanca", "MA", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Constantine", "DZ", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Oran", "DZ", 220, "city"},
				{"Algiers", "DZ", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"Ibadan", "NG", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Kano", "NG", 150, "city"},
				{"Lagos", "NG", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Giza", "EG", 300, "city"},
				{"Alexandria", "EG", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Cairo", "EG", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Cape Town", "ZA", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"Joburg", "ZA", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

var AsianMonopolyTheme = MonopolyTheme{
	Name: "asian",
	DirectionCards: []DirectionCards{
		{
			Direction: "top",
			Cards: []MonopolyCard{
				{"Riyadh", "SA", 60, "city"},
				{"Surprise", "special", 0, "special"},
				{"Jeddah", "SA", 60, "city"},
				{"Income Tax", "special", 0, "tax"},
				{"DXB Airport", "property", 200, "port"},
				{"Sharjah", "AE", 100, "city"},
				{"Treasure", "special", 0, "special"},
				{"Dubai", "AE", 100, "city"},
				{"Abu Dhabi", "AE", 120, "city"},
			},
		},
		{
			Direction: "right",
			Cards: []MonopolyCard{
				{"Bandung", "ID", 140, "city"},
				{"Gas Company", "property", 150, "company"},
				{"Surabaya", "ID", 140, "city"},
				{"Jakarta", "ID", 160, "city"},
				{"HND Airport", "property", 200, "port"},
				{"Izmir", "TR", 180, "city"},
				{"Surprise", "special", 0, "special"},
				{"Ankara", "TR", 180, "city"},
				{"Istanbul", "TR", 200, "city"},
			},
		},
		{
			Direction: "bottom",
			Cards: []MonopolyCard{
				{"Hyderabad", "IN", 220, "city"},
				{"Treasure", "special", 0, "special"},
				{"Delhi", "IN", 220, "city"},
				{"Mumbai", "IN", 240, "city"},
				{"LAX Airport", "property", 200, "port"},
				{"Busan", "KR", 260, "city"},
				{"Water Company", "property", 150, "company"},
				{"Incheon", "KR", 150, "city"},
				{"Seoul", "KR", 280, "city"},
			},
		},
		{
			Direction: "left",
			Cards: []MonopolyCard{
				{"Shenzhen", "CN", 300, "city"},
				{"Beijing", "CN", 300, "city"},
				{"Surprise", "special", 0, "special"},
				{"Shanghai", "CN", 320, "city"},
				{"LHR Airport", "property", 200, "port"},
				{"Treasure", "special", 0, "special"},
				{"Osaka", "JP", 350, "city"},
				{"Luxury Tax", "special", 0, "tax"},
				{"Tokyo", "JP", 400, "city"},
			},
		},
		{
			Direction: "corner",
			Cards: []MonopolyCard{
				{"GO", "corner", 0, "corner"},
				{"Jail", "corner", 0, "corner"},
				{"Vacation", "corner", 0, "corner"},
				{"Go to jail", "corner", 0, "corner"},
			},
		},
	},
}

// Themes map — when adding a theme, also add: frontend MONOPOLY_THEME_OPTIONS (CustomizationDialog.tsx) and frontend data/monopolyThemes.ts themes. Custom styling in frontend monopoly/themes/ is optional.
var Themes = map[string]MonopolyTheme{
	"default":  DefaultMonopolyTheme,
	"ancient":  AncientMonopolyTheme,
	"space":    SpaceMonopolyTheme,
	"nature":   NatureMonopolyTheme,
	"european": EuropeanMonopolyTheme,
	"american": AmericanMonopolyTheme,
	"african":  AfricanMonopolyTheme,
	"asian":    AsianMonopolyTheme,
}

// ---------------------------------------------------------------------------
// Custom theme loading (Firestore-backed)
// ---------------------------------------------------------------------------

var (
	customThemeCache   = make(map[string]MonopolyTheme)
	customThemeCacheMu sync.RWMutex
)

const monopolyThemeRedisPrefix = "monopoly_theme:"
const monopolyThemeRedisTTL = 3 * time.Hour

// InvalidateCustomMonopolyThemeCache allows controllers to clear a cached entry
// when a theme is updated via the API. Also removes from Redis if present.
func InvalidateCustomMonopolyThemeCache(themeID string) {
	customThemeCacheMu.Lock()
	delete(customThemeCache, themeID)
	customThemeCacheMu.Unlock()
	rdb := config.GetRedisClient()
	if rdb != nil {
		key := monopolyThemeRedisPrefix + themeID
		_ = rdb.Del(context.Background(), key).Err()
	}
}

// getThemeByID resolves a Monopoly theme by id, checking built-ins first,
// then Redis, then Firestore. Custom themes loaded from Firestore are stored in Redis and in-memory cache.
func getThemeByID(themeID string) (*MonopolyTheme, error) {
	if themeID == "" {
		return nil, fmt.Errorf("empty theme id")
	}

	if t, ok := Themes[themeID]; ok {
		return &t, nil
	}

	customThemeCacheMu.RLock()
	if t, ok := customThemeCache[themeID]; ok {
		customThemeCacheMu.RUnlock()
		return &t, nil
	}
	customThemeCacheMu.RUnlock()

	// Try Redis for custom themes (when theme is not in built-in list or is a UUID)
	rdb := config.GetRedisClient()
	if rdb != nil {
		key := monopolyThemeRedisPrefix + themeID
		val, err := rdb.Get(context.Background(), key).Result()
		if err == nil {
			var t MonopolyTheme
			if err := json.Unmarshal([]byte(val), &t); err == nil {
				customThemeCacheMu.Lock()
				customThemeCache[themeID] = t
				customThemeCacheMu.Unlock()
				return &t, nil
			}
		}
	}

	fs := config.GetFirestoreClient()
	if fs == nil {
		return nil, fmt.Errorf("firestore not initialized")
	}

	ctx := context.Background()
	doc, err := fs.Collection("monopolyThemes").Doc(themeID).Get(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to load custom theme %s: %w", themeID, err)
	}

	var firestoreTheme struct {
		Name       string `firestore:"name"`
		Directions []struct {
			Direction string `firestore:"direction"`
			Cards     []struct {
				Name    string `firestore:"name"`
				Icon    string `firestore:"icon"`
				Price   int    `firestore:"price"`
				Subtype string `firestore:"subtype"`
			} `firestore:"cards"`
		} `firestore:"directions"`
	}

	if err := doc.DataTo(&firestoreTheme); err != nil {
		log.Printf("[MonopolyThemeData] DataTo error for theme %s: %v", themeID, err)
		return nil, fmt.Errorf("failed to decode custom theme %s: %w", themeID, err)
	}

	theme := MonopolyTheme{
		Name:           firestoreTheme.Name,
		DirectionCards: make([]DirectionCards, 0, len(firestoreTheme.Directions)),
	}

	for _, d := range firestoreTheme.Directions {
		dirCards := DirectionCards{
			Direction: d.Direction,
			Cards:     make([]MonopolyCard, 0, len(d.Cards)),
		}
		for _, c := range d.Cards {
			dirCards.Cards = append(dirCards.Cards, MonopolyCard{
				Name:    c.Name,
				Icon:    c.Icon,
				Price:   c.Price,
				Subtype: c.Subtype,
			})
		}
		theme.DirectionCards = append(theme.DirectionCards, dirCards)
	}

	customThemeCacheMu.Lock()
	customThemeCache[themeID] = theme
	customThemeCacheMu.Unlock()

	// Store in Redis for subsequent lookups
	if rdb != nil {
		key := monopolyThemeRedisPrefix + themeID
		if b, err := json.Marshal(theme); err == nil {
			_ = rdb.Set(context.Background(), key, b, monopolyThemeRedisTTL).Err()
		}
	}

	return &theme, nil
}

// GetMonopolyThemeByID returns the theme by id (built-in or custom from Firestore/Redis). Used by HTTP handler for frontend theme loading.
func GetMonopolyThemeByID(themeID string) (*MonopolyTheme, error) {
	return getThemeByID(themeID)
}

// Get cards by direction
func GetCardDataByDirection(direction string, themeName string) []MonopolyCard {
	theme, err := getThemeByID(themeName)
	if err != nil || theme == nil {
		// Custom theme failed to load (Firestore/Redis unavailable or theme not found).
		// Fall back to the default theme so the board still has 40 valid positions.
		log.Printf("[MonopolyThemeData] theme %q unavailable (%v), falling back to default", themeName, err)
		if t, ok := Themes["default"]; ok {
			theme = &t
		} else {
			return []MonopolyCard{}
		}
	}

	for _, d := range theme.DirectionCards {
		if d.Direction == direction {
			return d.Cards
		}
	}
	return []MonopolyCard{}
}

func PositionArranger(theme string) []MonopolyCard {
	corner := GetCardDataByDirection("corner", theme)
	result := []MonopolyCard{}

	// Helper to find a specific corner card
	findCorner := func(name string) MonopolyCard {
		for _, c := range corner {
			if c.Name == name {
				return c
			}
		}
		return MonopolyCard{}
	}

	result = append(result, findCorner("GO"))
	result = append(result, GetCardDataByDirection("top", theme)...)
	result = append(result, findCorner("Jail"))
	result = append(result, GetCardDataByDirection("right", theme)...)
	result = append(result, findCorner("Vacation"))
	result = append(result, GetCardDataByDirection("bottom", theme)...)
	result = append(result, findCorner("Go to jail"))
	result = append(result, GetCardDataByDirection("left", theme)...)

	return result
}

func GetSpecialCardPositions(card string, theme string) int {
	// Start at 0 (GO)
	topCards := GetCardDataByDirection("top", theme)
	jailPos := len(topCards) + 1

	if card == "Jail" {
		return jailPos
	}

	rightCards := GetCardDataByDirection("right", theme)
	vacationPos := jailPos + len(rightCards) + 1

	if card == "Vacation" {
		return vacationPos
	}

	return 0
}

func GetPriceByPosition(position int, theme string) int {
	cards := PositionArranger(theme)
	if position < 0 || position >= len(cards) {
		return 0
	}
	return cards[position].Price
}

func CheckSpecialCard(position int, theme string) (bool, string) {
	cards := PositionArranger(theme)
	if position < 0 || position >= len(cards) {
		return false, ""
	}
	if cards[position].Icon == "special" && EffectiveSubtype(cards[position]) != "tax" {
		return true, cards[position].Name
	}
	return false, ""
}

func GetRandomCity(theme string) MonopolyCard {

	topCards := GetCardDataByDirection("top", theme)
	rightCards := GetCardDataByDirection("right", theme)
	bottomCards := GetCardDataByDirection("bottom", theme)
	leftCards := GetCardDataByDirection("left", theme)

	var cities []MonopolyCard

	allCards := append(topCards, append(rightCards, append(bottomCards, leftCards...)...)...)
	for _, card := range allCards {
		if card.Icon != "corner" && card.Icon != "special" && card.Icon != "property" {
			cities = append(cities, card)
		}
	}

	if len(cities) == 0 {
		return MonopolyCard{}
	}

	randomCity := cities[rand.Intn(len(cities))]

	return randomCity
}

func GetCityPosition(city string, theme string) int {
	cards := PositionArranger(theme)
	for i := range cards {
		if cards[i].Name == city {
			return i
		}
	}
	return 0
}

func GoToJailCheck(position int, theme string) bool {
	cards := PositionArranger(theme)
	if position < 0 || position >= len(cards) {
		return false
	}
	return cards[position].Name == "Go to jail"
}

func GetJailPosition(theme string) int {
	cards := PositionArranger(theme)
	for i := range cards {
		if cards[i].Name == "Jail" {
			return i
		}
	}
	return 0
}

func GetCardDetails(position int, theme string) MonopolyCard {
	cards := PositionArranger(theme)
	if position < 0 || position >= len(cards) {
		return MonopolyCard{}
	}
	return cards[position]
}

type PropertyInfo struct {
	Name     string
	Position int
}

func GetPropertyCards(theme string) []PropertyInfo {
	result := []PropertyInfo{}
	cards := PositionArranger(theme)
	for i := range cards {
		if cards[i].Icon == "property" {
			result = append(result, PropertyInfo{Name: cards[i].Name, Position: i})
		}
	}
	return result
}

func BuildableCheck(position int, theme string, currentPlayer string, players []*pb.Player) bool {
	// Allow both built-in and custom (Firestore/Redis) themes
	if _, err := getThemeByID(theme); err != nil {
		return false
	}

	cards := PositionArranger(theme)
	cardCountry := ""
	if position < 0 || position >= len(cards) {
		return false
	}
	cardCountry = cards[position].Icon

	// Cannot build on property, corner, or special cards
	if EffectiveSubtype(cards[position]) != "city" {
		return false
	}

	// Find the current player
	var currentPlayerData *pb.Player
	for _, player := range players {
		if player.Uid == currentPlayer {
			currentPlayerData = player
			break
		}
	}

	if currentPlayerData == nil {
		return false
	}

	// Player must own this position
	if !funk.Contains(currentPlayerData.Owns, int32(position)) {
		fmt.Printf("RETURN FALSE: Player does not own position %d\n", position)
		return false
	}

	// Get all cards in the same country
	countryCards := funk.Filter(cards, func(c MonopolyCard) bool {
		return c.Icon == cardCountry
	}).([]MonopolyCard)

	// Get positions of all cards in this country
	var countryCardPositions []int32
	for _, card := range countryCards {
		pos := int32(GetCityPosition(card.Name, theme))
		countryCardPositions = append(countryCardPositions, pos)
	}

	// Player must own ALL cards in this country to build
	result := funk.Subset(countryCardPositions, currentPlayerData.Owns)

	return result
}

// EvenBuildAllowed returns true if building on the given position is allowed under "even build" rules:
// the player may only add a house to a property that has the minimum level in its set, so that all
// properties in the set stay within one house of each other.
// Call this only when the game has even build enabled and BuildableCheck(position, ...) is already true.
func EvenBuildAllowed(position int, theme string, currentPlayer string, players []*pb.Player, positionStatus []*pb.PositionStatus) bool {
	setName := GetCardDetails(position, theme).Icon
	setPositions := GetPositionIdsBySet(setName, theme)

	var currentPlayerData *pb.Player
	for _, p := range players {
		if p.Uid == currentPlayer {
			currentPlayerData = p
			break
		}
	}
	if currentPlayerData == nil {
		return false
	}
	// Consider only positions in the set that the player owns (full set already verified by BuildableCheck)
	minLevel := 5
	var myLevelAtPosition int
	for _, pos := range setPositions {
		if !funk.Contains(currentPlayerData.Owns, pos) {
			continue
		}
		lvl := 0
		for _, ps := range positionStatus {
			if ps.Position != nil && *ps.Position == pos && ps.Level != nil {
				lvl = int(*ps.Level)
				if lvl < 0 {
					lvl = 0 // treat mortgaged as 0 for even-build build eligibility
				}
				break
			}
		}
		if int(pos) == position {
			myLevelAtPosition = lvl
		}
		if lvl < minLevel {
			minLevel = lvl
		}
	}
	return myLevelAtPosition == minLevel
}

// EvenDemolishAllowed returns true if demolishing on the given position is allowed under "even build" rules:
// the player may only remove a house from a property that has the maximum level in its set.
func EvenDemolishAllowed(position int, theme string, currentPlayer string, players []*pb.Player, positionStatus []*pb.PositionStatus) bool {
	setName := GetCardDetails(position, theme).Icon
	setPositions := GetPositionIdsBySet(setName, theme)

	var currentPlayerData *pb.Player
	for _, p := range players {
		if p.Uid == currentPlayer {
			currentPlayerData = p
			break
		}
	}
	if currentPlayerData == nil {
		return false
	}
	maxLevel := -1
	var myLevelAtPosition int
	for _, pos := range setPositions {
		if !funk.Contains(currentPlayerData.Owns, pos) {
			continue
		}
		lvl := 0
		for _, ps := range positionStatus {
			if ps.Position != nil && *ps.Position == pos && ps.Level != nil {
				lvl = int(*ps.Level)
				break
			}
		}
		if int(pos) == position {
			myLevelAtPosition = lvl
		}
		if lvl > maxLevel {
			maxLevel = lvl
		}
	}
	return myLevelAtPosition == maxLevel && maxLevel > 0
}

func VacationCheck(position int, theme string) bool {
	pos := GetSpecialCardPositions("Vacation", theme)
	return position == pos
}

func GetHighestPrice(theme string, country string) int {
	var highestPrice int
	cards := PositionArranger(theme)
	for _, card := range cards {
		if card.Icon == country {
			if card.Price > highestPrice {
				highestPrice = card.Price
			}
		}
	}
	return highestPrice
}

func GetSetByPosition(position int, theme string) []struct {
	name     string
	setName  string
	position int
} {
	var returnData []struct {
		name     string
		setName  string
		position int
	}

	cards := PositionArranger(theme)

	setName := ""

	for i := range cards {
		if i == position {
			setName = cards[i].Icon
			break
		}
	}

	for i := range cards {
		if cards[i].Icon == setName {
			returnData = append(returnData, struct {
				name     string
				setName  string
				position int
			}{name: cards[i].Name, setName: setName, position: i})
		}
	}

	return returnData
}

func GetPositionsBySet(setName string, theme string) []struct {
	name     string
	position int
	price    int
} {
	returnData := []struct {
		name     string
		position int
		price    int
	}{}

	cards := PositionArranger(theme)
	for i := range cards {
		if cards[i].Icon == setName {
			returnData = append(returnData, struct {
				name     string
				position int
				price    int
			}{name: cards[i].Name, position: i, price: cards[i].Price})
		}
	}
	return returnData
}

// GetPositionIdsBySet returns the position IDs (indices) for all properties in the set.
// Use this when you need a []int32 comparable with pb.Player.Owns.
func GetPositionIdsBySet(setName string, theme string) []int32 {
	positionStructs := GetPositionsBySet(setName, theme)
	ids := make([]int32, 0, len(positionStructs))
	for _, p := range positionStructs {
		ids = append(ids, int32(p.position))
	}
	return ids
}

func GetCompletionRatio(theme string, player *pb.Player, players []*pb.Player, position int) float64 {

	positionDetails := GetSetByPosition(position, theme) //NAME,SETNAME

	var setPositions []int

	for _, posn := range positionDetails {
		setPositions = append(setPositions, posn.position)
	}

	playerProperties := player.Owns

	setSize := len(setPositions)
	playerSetCount := 0

	for _, prop := range playerProperties {
		if funk.Contains(setPositions, int(prop)) {
			playerSetCount++
		}
	}

	completionRatio := float64(playerSetCount) / float64(setSize)

	return completionRatio
}

func GetAllSets(theme string) []string {
	var sets []string

	cards := PositionArranger(theme)

	for _, card := range cards {
		if card.Icon != "corner" && card.Icon != "special" && card.Icon != "property" && !funk.Contains(sets, card.Icon) {
			sets = append(sets, card.Icon)
		}
	}

	return sets
}

func GetSetNameByPosition(position int, theme string) string {
	cards := PositionArranger(theme)
	for i := range cards {
		if i == position {
			return cards[i].Icon
		}
	}
	return ""
}

func EffectiveSubtype(c MonopolyCard) string {
	if c.Subtype != "" {
		return c.Subtype
	}
	return "city"
}

func GetPositionsBySubtype(subType string, theme string) []int {
	result := []int{}
	cards := PositionArranger(theme)
	for i := range cards {
		if EffectiveSubtype(cards[i]) == subType {
			result = append(result, i)
		}
	}
	return result
}

func GetTaxAmount(cardName string, playerMoney int32) int {
	var taxAmount int

	// Map themed tax names to base types.
	// Position 4 taxes (row 1): Income Tax, Conservation Tax, Oxygen Tax
	// Position 38 taxes (row 4): Luxury Tax, Carbon Tax, Black Hole Tax
	switch cardName {
	case "Income Tax", "Conservation Tax", "Oxygen Tax":
		taxAmount = int(math.Round(float64(playerMoney) * 10 / 100))
	case "Luxury Tax", "Carbon Tax", "Black Hole Tax":
		taxAmount = 75
	}

	return taxAmount
}

func TaxCardCheck(position int, theme string) bool {
	cards := PositionArranger(theme)
	if position < 0 || position >= len(cards) {
		return false
	}
	return EffectiveSubtype(cards[position]) == "tax"
}
