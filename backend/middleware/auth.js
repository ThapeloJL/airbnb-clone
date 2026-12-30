const jwt = require('jsonwebtoken');

const User = require('../models/user');
const { ISSUER } = require('../utils/createToken');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { issuer: ISSUER });

    // Check the current user state so revoked tokens and changed roles take effect immediately.
    const user = await User.findById(decoded.userId).select('role tokenVersion');
    if (!user || user.tokenVersion !== (decoded.tokenVersion || 0)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action'
      });
    }

    next();
  };
};

module.exports = { auth, authorize };
