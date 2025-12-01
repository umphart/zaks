const bcrypt = require('bcryptjs');
const pool = require('./config/database');

const createAdminUser = async () => {
  try {
    const username = 'admin';
    const email = 'admin@example.com';
    const password = 'admin123';
    
    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const query = `
      INSERT INTO users (username, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
      RETURNING id, username, email, role
    `;

    const values = [username, email, password_hash, 'admin'];
    const result = await pool.query(query, values);

    if (result.rows[0]) {
      console.log('✅ Admin user created successfully!');
      console.log('Username:', result.rows[0].username);
      console.log('Email:', result.rows[0].email);
      console.log('Password: admin123 (Change this immediately!)');
    } else {
      console.log('⚠️  Admin user already exists');
    }

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    await pool.end();
    process.exit(0);
  }
};

createAdminUser();