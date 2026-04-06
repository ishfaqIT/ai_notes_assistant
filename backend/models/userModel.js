const pool = require('../config/db');

const findUserByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

const createUser = async (name, email, hashedPassword, role = 'user') => {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, hashedPassword, role]
  );
  return result.insertId;
};

const findUserById = async (id) => {
  const [rows] = await pool.query('SELECT id, name, email, role, usage_count, streak_count, created_at, premiumUntil FROM users WHERE id = ?', [id]);
  return rows[0];
};

const incrementUsageCount = async (id) => {
  await pool.query('UPDATE users SET usage_count = usage_count + 1 WHERE id = ?', [id]);
};

const updateStreak = async (id) => {
  const today = new Date().toISOString().split('T')[0];
  const [rows] = await pool.query('SELECT last_active_date, streak_count FROM users WHERE id = ?', [id]);
  
  if (rows.length === 0) return;

  const lastActiveDate = rows[0].last_active_date;
  const currentStreak = rows[0].streak_count || 0;

  if (lastActiveDate) {
    const lastDate = new Date(lastActiveDate);
    const todayDate = new Date(today);
    const diffTime = Math.abs(todayDate - lastDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Continuation of streak
      await pool.query('UPDATE users SET streak_count = streak_count + 1, last_active_date = ? WHERE id = ?', [today, id]);
    } else if (diffDays > 1) {
      // Streak broken
      await pool.query('UPDATE users SET streak_count = 1, last_active_date = ? WHERE id = ?', [today, id]);
    }
    // If diffDays === 0, it's the same day, do nothing
  } else {
    // First time activity
    await pool.query('UPDATE users SET streak_count = 1, last_active_date = ? WHERE id = ?', [today, id]);
  }
};

const getDashboardStats = async (userId) => {
  const [noteRows] = await pool.query('SELECT category, count(*) as count FROM notes WHERE user_id = ? GROUP BY category', [userId]);
  const [taskRows] = await pool.query('SELECT count(*) as total, sum(completed) as completed FROM tasks WHERE user_id = ?', [userId]);
  
  const totalNotes = noteRows.reduce((acc, row) => acc + row.count, 0);
  const totalTasks = Number(taskRows[0]?.total) || 0;
  const completedTasks = Number(taskRows[0]?.completed) || 0;
  
  // Identify weak subject (least represented category if notes > 0)
  let weakSubject = 'None';
  if (noteRows.length > 0) {
      const sorted = [...noteRows].sort((a, b) => a.count - b.count);
      weakSubject = sorted[0].category;
  }

  return {
    totalNotes,
    totalTasks,
    completedTasks,
    weakSubject,
    categoryDistribution: noteRows
  };
};

const setPremiumStatus = async (userId, expiry) => {
  await pool.query('UPDATE users SET premiumUntil = ? WHERE id = ?', [expiry, userId]);
};

const isPremiumUser = async (userId) => {
  const [rows] = await pool.query(
    'SELECT premiumUntil FROM users WHERE id = ? AND premiumUntil > NOW()', 
    [userId]
  );
  return rows.length > 0;
};

module.exports = {
  findUserByEmail,
  createUser,
  findUserById,
  incrementUsageCount,
  updateStreak,
  getDashboardStats,
  setPremiumStatus,
  isPremiumUser
};
