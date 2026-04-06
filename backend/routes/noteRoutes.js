const express = require('express');
const router = express.Router();
const { generateAndSaveNote, getMyNotes, getNote, deleteNote } = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateAndSaveNote);
router.get('/', protect, getMyNotes);
router.get('/:id', protect, getNote);
router.delete('/:id', protect, deleteNote);

module.exports = router;
