const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createCheckoutSession, webhook } = require('../controllers/paymentController');

router.post('/checkout', protect, createCheckoutSession);

// Raw body is applied in server.js before express.json — handler only here
router.post('/webhook', webhook);

module.exports = router;

