const express = require('express');
const router = express.Router();
const featureController = require('../controllers/featureController');
const authMiddleware = require('../middleware/authMiddleware');

// All features require authentication
router.use(authMiddleware.protect);

router.post('/exam-mode', featureController.handleExamMode);
router.post('/quiz', featureController.handleQuiz);
router.post('/revision', featureController.handleRevision);
router.post('/predict', featureController.handlePredict);

module.exports = router;
