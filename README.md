# Airbnb Clone

A full-stack accommodation marketplace with a customer frontend, host/admin dashboard, and Express/MongoDB API.

## Structure

- `frontend/`: customer-facing React/Vite application
- Admin and host management pages are included in `frontend/`
- `backend/`: Express API, Mongoose models, authentication, reservations, and uploads

## Architecture

```text
Customer Frontend / Host & Admin Dashboard ─ Axios ─ Express API ─ MongoDB
                                                     └─ Local uploads
```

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
- `CORS_ORIGIN`: comma-separated frontend origins

For the two Vite apps, optionally create `.env` files containing:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend and admin defaults already target `http://localhost:5000/api`.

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
