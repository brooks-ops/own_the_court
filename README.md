# Own The Court MVP

Own The Court is a first-version basketball/streetball MVP with three product modules:

- Court Finder
- Own Your Skills
- King of the Court

The backend is FastAPI with SQLite, SQLAlchemy, Pydantic schemas, CORS, and seed data. The frontend is React, Vite, Tailwind CSS, React Router, and a shared API client.
Court maps use OpenFreeMap through MapLibre.

## Project Structure

```text
backend/
  api.py
  database.py
  models.py
  points_config.py
  schemas.py
  seed.py
  requirements.txt
frontend/
  src/
    api/
    assets/
    components/
    pages/
  package.json
  tailwind.config.js
README.md
```

## Backend Setup

From the project root:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn api:app --reload
```

The API runs at:

```text
http://localhost:8000
```

Health check:

```text
http://localhost:8000/health
```

SQLite creates `backend/otc.db` on first startup and seeds:

- Demo user: `demo_user`, Demo Hooper, `@demohooper`
- Three courts
- Active check-ins
- Skill logs
- Pickup games
- One completed game
- OTC points ledger entries from the seeded activity

## Frontend Setup

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

The web app runs at:

```text
http://localhost:5173
```

If your API runs somewhere else, create `frontend/.env`:

```text
VITE_API_BASE_URL=http://localhost:8000
```

This local workspace currently uses `http://localhost:8001` because another app is using port `8000`.

## OTC Points

Point values live in `backend/points_config.py`.

- Training logged: 10 points per hour, rounded down to whole points
- Run participation: 15 points per run
- Confirmed win: 25 points per win
- Streak bonus: 2 wins +10, 3 wins +20, 4 wins +30, 5+ wins +50 per win

Points are calculated on the backend and stored in `points_ledger`.

## API Endpoints

- `GET /health`
- `GET /courts`
- `POST /courts`
- `GET /courts/{court_id}`
- `POST /courts/{court_id}/checkins`
- `GET /checkins/active`
- `GET /skills/logs`
- `POST /skills/logs`
- `GET /skills/summary`
- `GET /games`
- `POST /games`
- `POST /games/{game_id}/join`
- `POST /games/{game_id}/report-winner`
- `GET /points/ledger?user_id=demo_user`
- `GET /points/summary/{user_id}`
- `GET /leaderboard`
- `GET /profile/demo_user`

## Basic Smoke Test Notes

Run the backend, then verify:

```bash
curl http://localhost:8000/health
curl http://localhost:8000/courts
curl http://localhost:8000/skills/summary
curl http://localhost:8000/games
curl http://localhost:8000/leaderboard
curl http://localhost:8000/points/summary/demo_user
```

Run the frontend and verify:

- `/` loads dashboard data from the API.
- `/courts` lists seeded courts.
- `/courts/1` lets the demo user check in and updates active check-ins.
- `/skills` creates a skill log and refreshes recent logs plus category totals.
- `/king` creates a game, joins a game, and reports a winner.
- `/leaderboard` ranks players by total OTC points.
- `/profile` shows Demo Hooper stats, points breakdown, and recent points activity.
- The global `+` button creates a court from the user's current location and posts a run there.

## MVP Boundaries

This version intentionally does not include payments, full auth, notifications, reverse geocoding, or chat. Auth is mocked with the default local demo user.
