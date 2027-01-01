const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const validator = require('validator');

const User = require('../models/user');
const { createToken, ISSUER } = require('../utils/createToken');
const {
  setRefreshCookie,
  clearRefreshCookie,
  verifyRefreshCookie
} = require('../utils/refreshToken');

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
    const normalizedEmail = email.toLowerCase();

    if (role === 'host' && process.env.ALLOW_HOST_SELF_REGISTRATION === 'false') {
      return res.status(403).json({
        success: false,
        message: 'Host accounts must be approved by an administrator'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
      ]
    }).collation({ locale: 'en', strength: 2 });

    if (existingUser) {
      const field = existingUser.email === normalizedEmail ? 'email' : 'name';
      return res.status(409).json({
        success: false,
        message: `A user with this ${field} already exists`
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: role || 'user'
    });

    const token = createToken(user);
    setRefreshCookie(res, user);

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
  
      const { name, username, password } = req.body;
      const identifier = (name || username || '').trim();
      const findUser = (query) =>
        User.findOne(query)
          .collation({ locale: 'en', strength: 2 })
          .select('+password');

      let user = null;
      if (identifier.includes('@')) {
        const email = validator.normalizeEmail(identifier);
        if (email) user = await findUser({ email });
      }
      if (!user) user = await findUser({ name: identifier });
  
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
      setRefreshCookie(res, user);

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


// Exchange a valid HttpOnly refresh cookie for a new short-lived access token.
const refreshSession = async (req, res, next) => {
  try {
    const decoded = verifyRefreshCookie(req);
    if (!decoded) {
      clearRefreshCookie(res);
      return res.status(401).json({ success: false, message: 'Session expired' });
    }

    const user = await User.findById(decoded.userId).select('name email role tokenVersion');
    if (!user || user.tokenVersion !== (decoded.tokenVersion || 0)) {
      clearRefreshCookie(res);
      return res.status(401).json({ success: false, message: 'Session expired' });
    }

    setRefreshCookie(res, user);
    return res.status(200).json({
      success: true,
      token: createToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return next(error);
  }
};

// Revoke all tokens for this user by incrementing tokenVersion.
const logoutUser = async (req, res, next) => {
  try {
    const decoded = verifyRefreshCookie(req);
    let userId = decoded?.userId;

    const authHeader = req.headers.authorization;
    if (!userId && authHeader && authHeader.startsWith('Bearer ')) {
      try {
        userId = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET, { issuer: ISSUER }).userId;
      } catch {
        // Ignore invalid access tokens during logout.
      }
    }

    if (userId) {
      await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
    }
    clearRefreshCookie(res);
    return res.status(200).json({ success: true, message: 'Logged out' });
  } catch (error) {
    return next(error);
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
  refreshSession,
  logoutUser,
  getProfile
};