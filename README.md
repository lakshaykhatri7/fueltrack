# FuelTrack Beginner Version

This is the same FuelTrack application arranged for easier learning.

## Start the demo

```powershell
cd "C:\Users\Lakshay\Documents\Codex\2026-06-18\i-want-to-build-an-app\outputs\fueltrack-beginner-code"
.\START-DEMO.bat
```

Open `http://127.0.0.1:8020/`.

Admin login:

```text
admin@example.com
Admin@123
```

## Backend files

| File | Simple purpose |
|---|---|
| `main.py` | Starts FastAPI and serves React |
| `config.py` | Reads `.env` settings |
| `database.py` | Connects to PostgreSQL/SQLite |
| `models.py` | Defines the three database tables |
| `schemas.py` | Checks incoming form data |
| `security.py` | Password encryption and JWT tokens |
| `dependencies.py` | Finds the logged-in user |
| `helpers.py` | Demo Vahan lookup and JSON conversion |
| `routes.py` | Contains all API URLs |

## Frontend files

| File | Simple purpose |
|---|---|
| `main.jsx` | Starts React |
| `App.jsx` | Opens the website page |
| `api.js` | Sends requests to FastAPI |
| `pages/Website.jsx` | Login, user and admin screens |
| `styles.css` | Complete visual design |

## Application flow

```text
React form
   ↓
api.js
   ↓
FastAPI route
   ↓
SQLAlchemy model
   ↓
PostgreSQL
```

## PostgreSQL

Copy `backend/.env.example` to `backend/.env`, enter your correct PostgreSQL
password and port, then use `START-POSTGRES.bat`.

