const pool = require('../config/db');

const createTask = async (userId, topic, timeEstimate) => {
  const [result] = await pool.query(
    'INSERT INTO tasks (user_id, topic, time_estimate) VALUES (?, ?, ?)',
    [userId, topic, timeEstimate]
  );
  return result.insertId;
};

const getTasksByUser = async (userId) => {
  const [rows] = await pool.query('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  return rows;
};

const updateTaskStatus = async (id, userId, completed) => {
  const [result] = await pool.query(
    'UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?',
    [completed, id, userId]
  );
  return result.affectedRows;
};

const deleteTask = async (id, userId) => {
  const [result] = await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows;
};

module.exports = {
  createTask,
  getTasksByUser,
  updateTaskStatus,
  deleteTask
};
