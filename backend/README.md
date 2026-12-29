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
│   └── pickAccomodationFields.js
├── validators
│   ├── accommodationValidators.js
│   ├── reservationValidators.js
│   └── userValidators.js
├── package-lock.json
├── package.json
├── README.md
└── server.js
```
