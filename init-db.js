const pool = require('./config/database');
require('dotenv').config();

const createTables = async () => {
  try {
    console.log('Connecting to database...');
    
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created');

    // Create records table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS records (
        id SERIAL PRIMARY KEY,
        item_name VARCHAR(100) NOT NULL,
        weight DECIMAL(10, 2) NOT NULL,
        price_per_kg DECIMAL(10, 2) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        supplier_name VARCHAR(100) NOT NULL,
        transaction_date DATE NOT NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Records table created');

    // Create indexes for better performance
    await pool.query('CREATE INDEX IF NOT EXISTS idx_records_user_id ON records(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_records_transaction_date ON records(transaction_date)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_records_item_name ON records(item_name)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_records_supplier_name ON records(supplier_name)');
    
    console.log('✅ Indexes created');

    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Error creating tables:', error.message);
  } finally {
    await pool.end();
    process.exit(0);
  }
};

createTables();