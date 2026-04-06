const noteModel = require('../models/noteModel');
const userModel = require('../models/userModel');
const geminiService = require('../services/geminiService');

const getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 1. Fetch user profile (for streak)
    const user = await userModel.findUserById(userId);
    
    // 2. Fetch study stats (notes generated, weak subject)
    const stats = await userModel.getDashboardStats(userId);
    
    // 3. Fetch recent notes for AI analysis
    const notes = await noteModel.getNotesByUser(userId);
    const recentNotes = notes.slice(0, 5); // Analyze last 5 notes
    
    // 4. Generate AI Insights
    // This is computationally expensive, so we might want to cache this in a real app.
    // For now, we'll generate it on demand for the "High Converting" experience.
    const aiInsights = await geminiService.generateInsights(recentNotes);
    
    res.json({
      streak: user.streak_count || 0,
      stats,
      aiInsights
    });
  } catch (error) {
    console.error('Insight generation error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardData };
