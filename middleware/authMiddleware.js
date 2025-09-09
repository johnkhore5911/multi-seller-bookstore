const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};


// Middleware to check if user is a seller
const requireSeller = (req, res, next) => {
  // if (req.user.role !== 'seller') {
    // return res.status(403).json({ message: 'Access denied. Seller role required.' });
  // }
  next();
};

// Middleware to check if user is a buyer
const requireBuyer = (req, res, next) => {
  // if (req.user.role !== 'buyer') {
    // return res.status(403).json({ message: 'Access denied. Buyer role required.' });
  // }
  next();
};

module.exports = { authenticateToken, requireSeller, requireBuyer };
