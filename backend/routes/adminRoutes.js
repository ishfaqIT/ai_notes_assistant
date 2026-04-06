const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, getRecentLogs, deleteUser } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/stats', protect, admin, getDashboardStats);
router.get('/users', protect, admin, getAllUsers);
router.get('/logs', protect, admin, getRecentLogs);
router.delete('/users/:id', protect, admin, deleteUser);

module.exports = router;
