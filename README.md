# FitTrack Pro

A fitness tracking web application with a React frontend and an Express + MongoDB API. It supports account registration/login, workout logging, workout history and weight progress tracking.

## Architecture

| Layer | Stack |
|---|---|
| Frontend | React, React Router, Recharts, Axios |
| Backend | Node.js, Express |
| Database | MongoDB / Mongoose |
| Authentication | JWT |

## Run locally

### 1. Start MongoDB

Use a local MongoDB server or a MongoDB connection string you control.

### 2. Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and a long random `JWT_SECRET`. Then:

```bash
npm run dev
```

The API runs at `http://localhost:5000`; health check: `/health`.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

The frontend runs at `http://localhost:3000`. To use a hosted API, set `REACT_APP_API_URL` to the API base URL ending in `/api`.

## Free deployment blueprint

`render.yaml` defines:
- a free Node/Express API service;
- a free static React frontend;
- generated JWT secret;
- a required `MONGO_URI` environment variable.

To deploy, connect the repository to Render and create a Blueprint deployment. You must supply a MongoDB connection string. MongoDB Atlas offers a free tier in eligible regions/plans; verify its current limits before relying on it. The Blueprint does not create an Atlas account or supply database credentials.

Free Render web services can sleep while idle. The app's data lives in MongoDB, not the service filesystem.

## Checks

From `backend/` run:

```bash
npm test
```

This runs Node syntax checks across the API server, middleware, models and routes. It is not a substitute for an end-to-end test against a configured MongoDB instance.

## Security notes

- Never commit `.env` or real connection strings.
- Use a unique, strong `JWT_SECRET` in every deployed environment.
- CORS is restricted to `FRONTEND_ORIGINS`; update it if the deployed frontend URL changes.
- Do not use this learning project as a medical device or for emergency/clinical decisions.

## Author

Asjad Pathan · [GitHub](https://github.com/Asjadpathan31) · [Portfolio](https://asjadpathan31.github.io/portfolio/)
