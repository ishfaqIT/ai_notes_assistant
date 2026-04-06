const noteModel = require('../models/noteModel');
const userModel = require('../models/userModel');
const geminiService = require('../services/geminiService');
const pool = require('../config/db');

const logAction = async (userId, action, details) => {
    await pool.query('INSERT INTO logs (user_id, action, details) VALUES (?, ?, ?)', [userId, action, details]);
};

const generateAndSaveNote = async (req, res) => {
  const { topic, category, educationLevel } = req.body;

  // Premium check for free users (5 notes limit)
  if (!req.user.isPremium && req.user.usage_count >= 5) {
    return res.status(402).json({ 
      message: 'Free limit reached (5 notes). Upgrade to Premium for unlimited AI notes!' 
    });
  }

  try {
    const result = await geminiService.generateNoteContent(topic, category, educationLevel);
    
    let content = result.content;
    let statusCode = 201;
    let apiError = null;
    
    if (!result.success) {
      console.warn('Note generation fallback:', result.error);
      content = result.fallback || '# Generation Failed\\n\\n' + result.error;
      statusCode = 207; // Multi-status for fallback
      apiError = result.error;
      // Still save fallback note so UI doesn't break
    }
    
    const noteId = await noteModel.createNote(req.user.id, topic, category, educationLevel, content);
    
    await userModel.incrementUsageCount(req.user.id);
    await logAction(req.user.id, 'generate_note', JSON.stringify({ topic, category, educationLevel, success: result.success }));

    res.status(statusCode).json({
      id: noteId,
      topic,
      category,
      educationLevel,
      content,
      success: result.success,
      apiError,
      helpHint: result.success ? undefined : geminiService.plainHelpForNoteGenerationError(result.error),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyNotes = async (req, res) => {
  try {
    const notes = await noteModel.getNotesByUser(req.user.id);
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNote = async (req, res) => {
  try {
    const note = await noteModel.getNoteById(req.params.id, req.user.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteNote = async (req, res) => {
  try {
    const deleted = await noteModel.deleteNote(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ message: 'Note not found or unauthorized' });
    res.json({ message: 'Note removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { generateAndSaveNote, getMyNotes, getNote, deleteNote };
