# GeoAssist

GeoAssist is a full-stack application for managing technical interventions between client and technician users.

## Architecture

- `backend/`: Node.js REST API using Express 5 and Mongoose 8.
- `frontend/`: React 19 single-page application using Vite and React Router.
- MongoDB stores users, sectors, sites, and interventions.
- Leaflet displays GeoJSON locations.
- JWT and bcrypt provide authentication and password security.

## Implemented functionality

- Client and technician authentication.
- Role-protected API routes and frontend routes.
- Sector catalogue and client-owned site management.
- GeoJSON site and technician positions.
- Intervention creation, filtering, detail, history, and notes.
- Technician proximity search and secure claims.
- Intervention lifecycle:
  - `open`
  - `assigned`
  - `in_progress`
  - `completed`
- Client sector statistics.
- Seed data for local development.

## Prerequisites

- Node.js with npm.
- MongoDB.
- A modern browser.

## Backend setup

```powershell
cd backend
npm install
copy .env.example .env
```

Set the following environment variables in `backend/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | HTTP API port. Default: `5000`. |
| `MONGODB_URI` | MongoDB connection URI. |
| `CLIENT_URL` | Allowed frontend origin. |
| `JWT_SECRET_KEY` | Secret used to sign and verify JWT tokens. |

Start the API:

```powershell
npm start
```

Development mode:

```powershell
npm run dev
```

Load local seed data:

```powershell
npm run seed
```

The seed command replaces the local database data and must not be run against production data.

## Frontend setup

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` when the backend URL differs from `http://localhost:5000`.

## Tests

Backend:

```powershell
cd backend
npm test
```

Frontend:

```powershell
cd frontend
npm test
npm run lint
npm run build
```

## API

The backend exposes routes under `/api`, including authentication, sectors, sites, interventions, technicians, and statistics. `/api/health` returns the API status.

Protected API requests require:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Coordinates

Stored GeoJSON coordinates use `[longitude, latitude]`. Leaflet UI coordinates are converted to `[latitude, longitude]` for display.

## Repository

https://github.com/ayoub-elkhadir-d/GeoAssist
