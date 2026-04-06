const express = require('express');
const router = express.Router();
const { getMyTasks, createMyTask, toggleTaskStatus, deleteMyTask } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getMyTasks);
router.post('/', protect, createMyTask);
router.patch('/:id', protect, toggleTaskStatus);
router.delete('/:id', protect, deleteMyTask);

module.exports = router;
