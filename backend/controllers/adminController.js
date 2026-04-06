const pool = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const [userCountRows] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [noteCountRows] = await pool.query('SELECT COUNT(*) as count FROM notes');
    const [systemUsageRows] = await pool.query('SELECT SUM(usage_count) as total_usage FROM users');

    res.json({
      totalUsers: userCountRows[0].count,
      totalNotes: noteCountRows[0].count,
      apiUsage: systemUsageRows[0].total_usage || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, role, usage_count, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecentLogs = async (req, res) => {
  try {
    const [logs] = await pool.query(`
      SELECT logs.id, logs.action, logs.details, logs.created_at, users.email 
      FROM logs 
      JOIN users ON logs.user_id = users.id 
      ORDER BY logs.created_at DESC 
      LIMIT 100
    `);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User permanentely deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getAllUsers, getRecentLogs, deleteUser };
