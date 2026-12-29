const express = require("express");
const { body } = require("express-validator");

const { registerUser, loginUser, getProfile } = require("../controllers/userController");

const { auth } = require("../middleware/auth");
const { handleValidation, requireBody } = require("../middleware/validate");
const { loginValidators } = require("../validators/userValidators");

const router = express.Router();

// POST /api/users/register
router.post(
  "/register",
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
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long"),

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
  requireBody,
  loginValidators,
  handleValidation,
  loginUser,
);

// GET /api/users/profile
router.get("/profile", auth, getProfile);

module.exports = router;