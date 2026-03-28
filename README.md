# Color Match

A fast-paced reaction game that tests your brain's ability to separate word meaning from visual color. Built with React + Vite on the frontend and Django + SQLite on the backend.

---

## Gameplay

Two cards appear on screen:

- **Top card** — a color word (e.g. *RED*) written in some ink color
- **Bottom card** — a color word written in a specific text color

**Your job:** does the *meaning* of the top word match the *text color* of the bottom word?

Press **D / →** for YES, **A / ←** for NO. You have 45 seconds.

### Scoring

| Factor | Effect |
|--------|--------|
| Correct answer | +10 base points |
| Streak multiplier | ×1 – ×10 (every 4 correct = +1 level) |
| Speed bonus | <500 ms → ×2.0 · <800 ms → ×1.5 · <1200 ms → ×1.2 |

### Difficulty scaling

Difficulty increases as your streak grows, adding visual and word traps designed to fool pattern recognition.

| Level | Visual trap | Word trap |
|-------|-------------|-----------|
| 0 | — | — |
| 1 | 40% | — |
| 2 | 65% | 40% |
| 3 | 80% | 55% |

---

## Tech Stack

**Frontend**
- React 18 · Vite · Tailwind CSS

**Backend**
- Django 4.2 · Django REST Framework · SimpleJWT · SQLite

---

## Project Structure

```
Color Match/
├── src/
│   ├── api/              # Fetch-based API client
│   ├── components/       # UI components (GameScreen, GameOver, HUD, …)
│   ├── contexts/         # AuthContext (login / register / logout)
│   ├── hooks/            # useGameEngine, useKeyboard, useAudio, useTheme
│   ├── pages/            # HomePage (split-layout with auth panel)
│   └── utils/            # gameLogic, scoreStorage, config
├── backend/
│   ├── api/              # Django app — User + GameScore models, views
│   ├── colormatch_backend/  # Django project settings & URLs
│   ├── manage.py
│   └── requirements.txt
├── vite.config.js        # Dev proxy: /api → localhost:8000
└── tailwind.config.js
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- Python ≥ 3.10

### Frontend

```bash
npm install
npm run dev
# → http://localhost:5173
```

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
# → http://localhost:8000
```

The Vite dev server automatically proxies `/api/*` requests to the Django backend, so no CORS configuration is needed during development.

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register/` | — | Create account |
| POST | `/api/auth/login/` | — | Get JWT tokens |
| POST | `/api/auth/refresh/` | — | Refresh access token |
| GET | `/api/auth/me/` | JWT | Current user info |
| GET | `/api/scores/` | JWT | Score history + high score |
| POST | `/api/scores/` | JWT | Save a game result |

Tokens are stored in `localStorage` (`cm_access`, `cm_refresh`). All authenticated requests include `Authorization: Bearer <token>`.

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `A` / `←` | NO |
| `D` / `→` | YES |
| `Space` | Pause / Resume |
| `Enter` | Start / Restart |

---

## Configuration

### Backend (`backend/colormatch_backend/settings.py`)

| Setting | Default | Notes |
|---------|---------|-------|
| `SECRET_KEY` | insecure placeholder | **Change before deploying** |
| `DEBUG` | `True` | Set `False` in production |
| `ALLOWED_HOSTS` | `['*']` | Restrict in production |
| Access token lifetime | 2 hours | Configurable via `SIMPLE_JWT` |
| Refresh token lifetime | 7 days | Configurable via `SIMPLE_JWT` |

### Game constants (`src/utils/config.js`)

| Constant | Value |
|----------|-------|
| `GAME_TIME` | 45 s |
| `BASE_SCORE` | 10 pts |
| `DOTS_PER_LEVEL` | 4 |
| Max multiplier | ×10 |

---

## License

MIT — see [LICENSE](LICENSE).
