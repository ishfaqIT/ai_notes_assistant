const pool = require('../config/db');

const createNote = async (userId, topic, category, educationLevel, content) => {
  const [result] = await pool.query(
    'INSERT INTO notes (user_id, topic, category, education_level, content) VALUES (?, ?, ?, ?, ?)',
    [userId, topic, category, educationLevel, content]
  );
  return result.insertId;
};

const getNotesByUser = async (userId) => {
  const [rows] = await pool.query('SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  return rows;
};

const getNoteById = async (id, userId) => {
  const [rows] = await pool.query('SELECT * FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0];
};

const deleteNote = async (id, userId) => {
  const [result] = await pool.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows;
};

module.exports = {
  createNote,
  getNotesByUser,
  getNoteById,
  deleteNote
};
