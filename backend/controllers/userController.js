const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

const User = require('../models/user');
const createToken = require('../utils/createToken');

// Register a new user
const registerUser = async (req, res, next) => {
  try {
    // Check validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'user'
    });

    const token = createToken(user);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const loginUser = async (req, res, next) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
  
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }
  
      const { name, password } = req.body;
      const identifier = name.trim();
      let user = null;

      if (identifier.includes('@')) {
        user = await User.findOne({ email: identifier.toLowerCase() }).select('+password');
      } else {
        const escaped = identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const matches = await User.find({
          name: { $regex: `^${escaped}$`, $options: 'i' }
        })
          .select('+password')
          .limit(2);

        if (matches.length > 1) {
          return res.status(401).json({
            success: false,
            message: 'Please log in with your email address'
          });
        }

        user = matches[0] || null;
      }
  
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid name or password'
        });
      }
  
      // Compare password
      const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
      );
  
      if (!isPasswordCorrect) {
        return res.status(401).json({
          success: false,
          message: 'Invalid name or password'
        });
      }
  
      const token = createToken(user);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  };


const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile
};