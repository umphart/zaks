// config/database.js
const { Pool } = require('pg');
require('dotenv').config();

// Parse DATABASE_URL if provided (Render provides this)
let connectionConfig = {};

if (process.env.DATABASE_URL) {
  // Use DATABASE_URL from Render
  connectionConfig = {
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false  // Required for Render PostgreSQL
    }
  };
} else {
  // Use individual environment variables
  connectionConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === 'true' ? {
      rejectUnauthorized: false
    } : false
  };
}

// Connection pool configuration for Render Basic plan
const pool = new Pool({
  ...connectionConfig,
  max: 10,                    // Basic plan max connections
  idleTimeoutMillis: 30000,   // Close idle clients after 30 seconds
  connectionTimeoutMillis: 5000, // Timeout for connection attempts
  allowExitOnIdle: true
});

// Log connection details (without password)
console.log('Database Configuration:', {
  host: connectionConfig.host || connectionConfig.connectionString?.split('@')[1]?.split('/')[0],
  database: connectionConfig.database || connectionConfig.connectionString?.split('/').pop(),
  user: connectionConfig.user || connectionConfig.connectionString?.split('://')[1]?.split(':')[0],
  ssl: !!connectionConfig.ssl,
  maxConnections: 10
});

// Event listeners for debugging
pool.on('connect', () => {
  console.log('New client connected to database pool');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};