# Airbnb Clone

A full-stack accommodation marketplace with a customer frontend, host/admin dashboard, and Express/MongoDB API.

## Structure

- `frontend/`: customer-facing React/Vite application
- Admin and host management pages are included in `frontend/`
- `backend/`: Express API, Mongoose models, authentication, reservations, and uploads



## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB local instance or MongoDB Atlas

## Install

```powershell
npm install --prefix backend
npm install --prefix frontend
```

## Configure

Copy `backend/.env.example` to `backend/.env` and set:

- `PORT`: API port; defaults to `5000`
- `MONGODB_URI`: MongoDB connection URI
- `JWT_SECRET`: long random secret
- `JWT_REFRESH_SECRET`: separate long random secret for HttpOnly refresh cookies
- `CORS_ORIGIN`: comma-separated frontend origins
- `TRUST_PROXY`: number of trusted reverse proxies (only set when behind a proxy)
- `IMAGE_CDN_ORIGIN`: optional HTTPS origin allowed in listing image URLs
- `ALLOW_HOST_SELF_REGISTRATION`: `false` to require admin approval for hosts

Create Login Details for host:

name : Jane
email : jane@example.com
password : Password123

Create Login Details for User : 
name : John
email : john@example.com
password : Password123!


Create the first admin account with:


```powershell
npm run create:admin --prefix backend -- "Admin" "admin@example.com" "StrongPass123"
```

For the frontend, optionally create `frontend/.env` containing:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend defaults target `http://localhost:5000/api` in development and `/api` in production.

### Production notes

- Set `NODE_ENV=production`, a production `MONGODB_URI`, a production `CORS_ORIGIN` (no localhost), and `VITE_API_URL` to the deployed API. Inject secrets via your host's secret manager; do not deploy `backend/.env`.
- Proxy `/api` and `/uploads` to the backend from your frontend host; `frontend/vercel.json` and `frontend/public/_redirects` are configured to leave those paths alone.
- Serve `frontend/dist` from the backend (set `NODE_ENV=production`) or from a separate host with CORS configured.
- Run `npm run cleanup:uploads --prefix backend` periodically (e.g. via cron) to remove unreferenced upload files older than 7 days.

## Run

Start each application in its own terminal:

```powershell
npm run dev --prefix backend
npm run dev --prefix frontend
```

Default addresses:

- API: `http://localhost:5000`
- Customer frontend: `http://localhost:5173`
- Admin routes: `/admin/view-listings` (after signing in with an admin account)

## Build and lint

```powershell
npm run lint --prefix frontend
npm run build --prefix frontend
```

## API notes

- Public listing discovery is available from `/api/accommodations`.
- Authenticated host/admin listing management is available from `/api/accommodations/host`.
- Listings and reservations require the `Authorization: Bearer <token>` header.
- Reservation prices are authoritative when calculated by the backend.
- Uploaded files are served from `/uploads`.

## Current limitations

- Local listing image upload is available to host and admin accounts.
- No automated test suite is currently included.
- MongoDB availability and external credentials are required for live API/database verification.
