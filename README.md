# GeoAssist

GeoAssist is a full-stack application with a React + TypeScript frontend and a
Node.js + Express API backed by MongoDB.

## Project structure

- `frontend/` - React application powered by Vite
- `backend/` - Express API and MongoDB connection

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB (local instance or MongoDB Atlas)

## Run locally

1. Configure the API:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Set `MONGODB_URI` in `backend/.env` to your MongoDB connection string.

2. In another terminal, run the frontend:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

The API listens on `http://localhost:5000` by default. Its health endpoint is
`GET /api/health`.
