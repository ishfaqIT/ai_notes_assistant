const jwt = require('jsonwebtoken');
const { updateStreak } = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-in-production';

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      
req.user = decoded; 
      req.user.isPremium = await require('../models/userModel').isPremiumUser(decoded.id).catch(() => false);
      
      // Update study streak on every valid interaction
      if (req.user && req.user.id) {
          updateStreak(req.user.id).catch(err => console.error('Streak update failed:', err));
      }
      
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };
