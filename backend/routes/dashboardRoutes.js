const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getDashboardData } = require('../controllers/insightController');

router.get('/summary', protect, getDashboardData);

module.exports = router;
