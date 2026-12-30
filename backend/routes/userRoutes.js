const express = require("express");
const { body } = require("express-validator");

const {
  registerUser,
  loginUser,
  refreshSession,
  logoutUser,
  getProfile
} = require("../controllers/userController");

const { auth } = require("../middleware/auth");
const { handleValidation, requireBody } = require("../middleware/validate");
const { credentialLimiter } = require("../middleware/rateLimiters");
const { loginValidators } = require("../validators/userValidators");

const router = express.Router();

// POST /api/users/register
router.post(
  "/register",
  credentialLimiter,
  requireBody,
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2 })
      .withMessage("Name must be at least 2 characters long"),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail(),

    body("password")
      .isString()
      .withMessage("Password must be a string")
      .bail()
      .isLength({ min: 8, max: 128 })
      .withMessage("Password must be between 8 and 128 characters")
      .bail()
      .matches(/[A-Za-z]/)
      .withMessage("Password must include a letter")
      .bail()
      .matches(/[0-9]/)
      .withMessage("Password must include a number"),

    body("role")
      .optional()
      .isIn(["user", "host"])
      .withMessage("Invalid user role"),
  ],
  handleValidation,
  registerUser,
);

// POST /api/users/login
router.post(
  "/login",
  credentialLimiter,
  requireBody,
  loginValidators,
  handleValidation,
  loginUser,
);

// POST /api/users/refresh — rotate access token using HttpOnly refresh cookie
router.post("/refresh", credentialLimiter, refreshSession);

// POST /api/users/logout — revoke all tokens for the current user
router.post("/logout", logoutUser);

// GET /api/users/profile
router.get("/profile", auth, getProfile);

module.exports = router;