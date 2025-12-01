// database/init.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'postgres' // Connect to default database first
});

const setupSQL = `
-- Create database if not exists
SELECT 'CREATE DATABASE scrap_management'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'scrap_management')\\gexec

-- Connect to the new database


-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Records table
CREATE TABLE IF NOT EXISTS records (
    id SERIAL PRIMARY KEY,
    item_name VARCHAR(50) NOT NULL,
    weight DECIMAL(10, 2) NOT NULL,
    price_per_kg DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    supplier_name VARCHAR(100) NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_records_date ON records(transaction_date);
CREATE INDEX IF NOT EXISTS idx_records_item ON records(item_name);
CREATE INDEX IF NOT EXISTS idx_records_supplier ON records(supplier_name);
CREATE INDEX IF NOT EXISTS idx_records_created_at ON records(created_at);
CREATE INDEX IF NOT EXISTS idx_records_user_id ON records(user_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Insert sample admin user (password: admin123)
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@scrapmanagement.com', '$2a$10$8K1p/a0dRT.7Rc29zUw4ZeW7x7L7D3Bz2Q2Vk3Vk3Vk3Vk3Vk3Vk3', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Insert sample data
INSERT INTO records (item_name, weight, price_per_kg, total_amount, supplier_name, user_id, transaction_date) VALUES
('iron', 100.50, 45.75, 4597.88, 'Musa Suppliers', 1, '2024-01-15'),
('ceramic', 75.25, 12.50, 940.63, 'Ali Enterprises', 1, '2024-01-15'),
('copper', 25.75, 320.00, 8240.00, 'Hassan Metals', 1, '2024-01-16'),
('aluminum', 60.00, 85.25, 5115.00, 'Bello Scrap', 1, '2024-01-16'),
('brass', 15.50, 180.75, 2801.63, 'Kane Brothers', 1, '2024-01-17')
ON CONFLICT DO NOTHING;
`;

async function setupDatabase() {
  try {
    const client = await pool.connect();
    
    // Create database
    await client.query('CREATE DATABASE scrap_management');
    console.log('✅ Database created successfully');
    
    await client.end();
    
    // Now connect to the new database and create tables
    const scrapPool = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: 'scrap_management'
    });
    
    const scrapClient = await scrapPool.connect();
    
    // Create tables
    await scrapClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await scrapClient.query(`
      CREATE TABLE IF NOT EXISTS records (
        id SERIAL PRIMARY KEY,
        item_name VARCHAR(50) NOT NULL,
        weight DECIMAL(10, 2) NOT NULL,
        price_per_kg DECIMAL(10, 2) NOT NULL,
        total_amount DECIMAL(12, 2) NOT NULL,
        supplier_name VARCHAR(100) NOT NULL,
        transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create indexes
    await scrapClient.query('CREATE INDEX IF NOT EXISTS idx_records_date ON records(transaction_date)');
    await scrapClient.query('CREATE INDEX IF NOT EXISTS idx_records_item ON records(item_name)');
    await scrapClient.query('CREATE INDEX IF NOT EXISTS idx_records_supplier ON records(supplier_name)');
    await scrapClient.query('CREATE INDEX IF NOT EXISTS idx_records_created_at ON records(created_at)');
    
    // Insert sample data
    await scrapClient.query(`
      INSERT INTO records (item_name, weight, price_per_kg, total_amount, supplier_name, transaction_date) VALUES
      ('iron', 100.50, 45.75, 4597.88, 'Musa Suppliers', '2024-01-15'),
      ('ceramic', 75.25, 12.50, 940.63, 'Ali Enterprises', '2024-01-15'),
      ('copper', 25.75, 320.00, 8240.00, 'Hassan Metals', '2024-01-16'),
      ('aluminum', 60.00, 85.25, 5115.00, 'Bello Scrap', '2024-01-16'),
      ('brass', 15.50, 180.75, 2801.63, 'Kane Brothers', '2024-01-17')
      ON CONFLICT DO NOTHING
    `);
    
    console.log('✅ Tables created successfully');
    console.log('✅ Sample data inserted successfully');
    
    await scrapClient.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();