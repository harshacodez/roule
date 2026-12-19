<div align="center">

<img src="docs/cover.webp" alt="Roule.io: Ludo, UNO and Monopoly boards side by side" width="820">

# Roule.io

**Ludo, UNO and Monopoly in the browser, live with friends or against bots.**

[![CI](https://github.com/harshacodez/roule/actions/workflows/ci.yml/badge.svg)](https://github.com/harshacodez/roule/actions/workflows/ci.yml)
![Go](https://img.shields.io/badge/Go-1.24-00ADD8?logo=go&logoColor=white)
![React](https://img.shields.io/badge/React-TypeScript-3178C6?logo=react&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-state%20%2B%20timers-DC382D?logo=redis&logoColor=white)
![Protobuf](https://img.shields.io/badge/Protobuf-over%20WebSocket-4A4A55)

</div>

Open a link, pick a name, play. Roule is a real-time multiplayer platform in three parts: a Go game server that owns the rules, a React client that draws the tables, and a small Bun service that handles coins and checkout. It is about 87,000 lines of hand-written Go and TypeScript, built solo.

## The games

| Ludo | UNO | Monopoly |
| :---: | :---: | :---: |
| <img src="docs/ludo.webp" alt="Ludo table with chat and player list"> | <img src="docs/uno.webp" alt="UNO table with a hand of cards"> | <img src="docs/monopoly.webp" alt="Monopoly board with trades and players"> |
| 8 animated boards, 3D dice and custom tokens | Stacked turns, direction changes, "say UNO" calls | Auctions, trades, jail, bankruptcy and a custom board editor |

**Every table has** invite links, chat with GIFs, vote-to-kick, reconnection, turn timers and bots that fill empty seats.

**Make it yours:** 7 UNO decks, 6 sets of dice, 8 Monopoly worlds from Ancient to Space, and collectible tokens drawn in pseudo-3D with Zdog.

<img src="docs/tokens.webp" alt="Token shop with robot, donut, rocket and more" width="620">

## Interesting problems, and where they are solved

| Problem | Approach | Code |
| --- | --- | --- |
| Two players act in the same instant | Each move runs in a Redis `WATCH` transaction with retries. Broadcasts are returned by the mutation and sent only after the commit, so nobody sees a state that did not happen | [`optimistic.go`](backend/helpers/optimistic.go) |
| Turn timers must survive a restart | Deadlines live in a Redis sorted set, claimed with a lock so a timer fires once even with several servers | [`timerService.go`](backend/helpers/timerService.go) |
| One slow phone should not stall a room | A single-owner hub loop with no mutexes, bounded per-client queues, write deadlines and pooled buffers | [`hub.go`](backend/hub/hub.go) |
| Bots that feel like opponents | Separate heuristics for bidding, building, trading, survival and knowing when to give up | [`heuristics/`](backend/controllers/gameControllers/monopoly/heuristics) |
| Small messages on mobile networks | One Protobuf schema, generated for both Go and TypeScript | [`proto/`](backend/proto) |
| A panic in one game | Recovery wrappers around goroutines, Sentry reports and Prometheus metrics at `/metrics` | [`recover.go`](backend/recovery/recover.go) |

## Project layout

```text
backend/     Go, Fiber, Redis, Firebase Auth. Game rules, bots, WebSocket hub
frontend/    React, TypeScript, Vite, Zustand, Tailwind CSS. Also packaged for Android with Capacitor
payments/    Bun, Elysia. Coin balance, PayPal and Polar checkout, webhooks
```

## Run it locally

You need Go 1.24+, Node 20+, [Bun](https://bun.sh), Redis, and a Firebase project with Authentication and Firestore enabled.

```bash
git clone https://github.com/harshacodez/roule.git
cd roule
for app in backend frontend payments; do cp $app/.env.example $app/.env; done
```

1. Download a Firebase service account key and point `FIREBASE_CONFIG_PATH` at it in `backend/.env` and `payments/.env`.
2. Copy the Firebase web app settings into `frontend/.env`.
3. Start each part in its own terminal:

```bash
cd backend && go run .                  # http://localhost:3000
cd frontend && npm install && npm run dev   # http://localhost:5173
cd payments && bun install && bun run dev   # http://localhost:3500, only needed for the shop
```

Every setting is explained in the `.env.example` next to it. PayPal and Polar default to their sandboxes.

## Adding a theme

Dice, Ludo boards and Monopoly worlds are plain data files. The guides sit next to the code: [dice](frontend/src/components/boards/board-components/dice) and [Monopoly](frontend/src/components/boards/board-components/monopoly/themes/README.md).

## Trademarks

UNO is a trademark of Mattel and MONOPOLY is a trademark of Hasbro. This is an independent portfolio project, not affiliated with or endorsed by either.

## License

Source available for learning and review, not for commercial use. See [LICENSE.md](LICENSE.md).

---

Designed and built by [Harsha](https://heyharsha.dev).
