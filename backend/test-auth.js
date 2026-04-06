const express = require('express');
const pool = require('./config/db');
const app = express();
app.use(express.json());

app.post('/test-register', async (req, res) => {
  try {
    const {name, email, password} = req.body;
    const hashed = '$2b$10$K.0zL8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8'; // dummy hash for 'password123'
    await pool.query('INSERT IGNORE INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashed]);
    res.json({message: 'Test user created/verified'});
  } catch (e) {
    res.status(500).json({error: e.message});
  }
});

app.post('/test-login', async (req, res) => {
  try {
    const {email} = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length) {
      res.json({message: 'User exists', user: rows[0]});
    } else {
      res.status(404).json({message: 'No user'});
    }
  } catch (e) {
    res.status(500).json({error: e.message});
  }
});

app.listen(5001, () => console.log('Test auth on 5001'));

