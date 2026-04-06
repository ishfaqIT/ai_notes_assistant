const geminiService = require('../services/geminiService');
const pool = require('../config/db');

const logAction = async (userId, action, details) => {
    try {
        await pool.query('INSERT INTO logs (user_id, action, details) VALUES (?, ?, ?)', [userId, action, details]);
    } catch (err) {
        console.error('Logging failed:', err);
    }
};

const handleExamMode = async (req, res) => {
    const { topic, educationLevel } = req.body;
    try {
        const result = await geminiService.generateExamModeNotes(topic, educationLevel);
        await logAction(req.user.id, 'exam_mode', JSON.stringify({ topic, educationLevel, success: result.success }));
        
        if (result.success) {
            res.json({ content: result.content });
        } else {
            res.status(503).json({ 
                message: 'AI temporarily unavailable', 
                error: result.error, 
                fallback: result.fallback 
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const handleQuiz = async (req, res) => {
    const { topic, educationLevel } = req.body;
    try {
        const result = await geminiService.generateQuiz(topic, educationLevel);
        await logAction(req.user.id, 'take_quiz', JSON.stringify({ topic, educationLevel, success: result.success }));
        
        if (result.success) {
            res.json({ content: result.content });
        } else {
            res.status(503).json({ 
                message: 'AI temporarily unavailable', 
                error: result.error, 
                fallback: result.fallback 
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const handleRevision = async (req, res) => {
    const { topic, educationLevel } = req.body;
    try {
        const result = await geminiService.generateRevision(topic, educationLevel);
        await logAction(req.user.id, 'quick_revision', JSON.stringify({ topic, educationLevel, success: result.success }));
        
        if (result.success) {
            res.json({ content: result.content });
        } else {
            res.status(503).json({ 
                message: 'AI temporarily unavailable', 
                error: result.error, 
                fallback: result.fallback 
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const handlePredict = async (req, res) => {
    const { topic, educationLevel } = req.body;
    try {
        const result = await geminiService.predictQuestions(topic, educationLevel);
        await logAction(req.user.id, 'predict_questions', JSON.stringify({ topic, educationLevel, success: result.success }));
        
        if (result.success) {
            res.json({ content: result.content });
        } else {
            res.status(503).json({ 
                message: 'AI temporarily unavailable', 
                error: result.error, 
                fallback: result.fallback 
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    handleExamMode,
    handleQuiz,
    handleRevision,
    handlePredict
};
