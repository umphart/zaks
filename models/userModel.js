// models/userModel.js
const pool = require('../config/database');
const bcrypt = require('bcryptjs');

// Create new user
const create = async (userData) => {
  const { username, email, password, role = 'admin' } = userData;
  
  // Hash password
  const saltRounds = 10;
  const password_hash = await bcrypt.hash(password, saltRounds);

  const query = `
    INSERT INTO users (username, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, username, email, role, created_at
  `;

  const values = [username, email, password_hash, role];
  const result = await pool.query(query, values);
  return result.rows[0];
};

// Find user by email
const findByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1';
  const result = await pool.query(query, [email]);
  return result.rows[0];
};

// Find user by username
const findByUsername = async (username) => {
  const query = 'SELECT * FROM users WHERE username = $1';
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

// Find user by ID
const findById = async (id) => {
  const query = 'SELECT id, username, email, role, created_at FROM users WHERE id = $1';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Get all admin users
const findAdmins = async () => {
  const query = 'SELECT id, username, email, created_at FROM users WHERE role = $1';
  const result = await pool.query(query, ['admin']);
  return result.rows;
};

// Check if any admin exists
const hasAdminUsers = async () => {
  const query = 'SELECT COUNT(*) FROM users WHERE role = $1';
  const result = await pool.query(query, ['admin']);
  return parseInt(result.rows[0].count) > 0;
};

// Verify password
const verifyPassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  create,
  findByEmail,
  findByUsername,
  findById,
  findAdmins,
  hasAdminUsers,
  verifyPassword
};