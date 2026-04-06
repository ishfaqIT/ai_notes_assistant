const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

async function run() {
  try {
    const conn = await mysql.createConnection({ 
        host: process.env.DB_HOST || 'localhost', 
        user: process.env.DB_USER || 'root', 
        password: process.env.DB_PASSWORD || '' 
    });
    
    console.log('Connected to MySQL. Creating database...');
    await conn.query('CREATE DATABASE IF NOT EXISTS ai_notes');
    await conn.query('USE ai_notes');
    
    console.log('Applying schema...');
const sql = fs.readFileSync('./database/schema.sql').toString();
    const queries = sql.split(';');
    for (let q of queries) {
      if (q.trim()) await conn.query(q);
    }
    
    console.log('Database initialized successfully.');
    await conn.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

run();
