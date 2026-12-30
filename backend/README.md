# Airbnb clone Backend API

REST API for an Airbnb-style booking app.It handles accommodation listings, reservations and JWT authentication for two clients : the customer frontend and the admin dashboard.

## Tech Stack
- Node.js 
- Express
- MongoDB Altas with Mongoose 
- Express-validator for input validation
- helmet , cors and express-rate-limit for security 
- Multer for image uploads
- Morgan for request logging

## Authentication

Login uses a user name and password. The name is case-insensitive for
login and must be unique regardless of letter case.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/users/login` | Log in with `name` and `password` |
| POST | `/api/users/register` | Register a user |
| GET | `/api/users/profile` | Return the authenticated user |

Login request:

```http
POST /api/users/login
Content-Type: application/json

{
  "name": "Guest User",
  "password": "password"
}
```

The successful response keeps the existing `token` and `user` shape. Invalid
credentials return `401` with `{"success":false,"message":"Invalid name or password"}`.

## Project Structure 

```
backend/
├── config
│   └── db.js
├── controllers
│   ├── accommodationController.js
│   ├── reservationController.js
│   ├── uploadController.js
│   └── userController.js
├── middleware
│   ├── auth.js
│   ├── errorHandler.js
│   ├── upload.js
│   └── validate.js
├── models
│   ├── accommodation.js
│   ├── reservation.js
│   └── user.js
├── routes
│   ├── accommodationRoutes.js
│   ├── reservationRoutes.js
│   ├── uploadRoutes.js
│   └── userRoutes.js
├── uploads
├── utils
│   ├── createToken.js
│   ├── cleanupUploads.js
│   ├── pickAccommodationFields.js
│   ├── refreshToken.js
│   └── withListingLock.js
├── validators
│   ├── accommodationValidators.js
│   ├── reservationValidators.js
│   └── userValidators.js
├── package-lock.json
├── package.json
├── README.md
└── server.js
```
