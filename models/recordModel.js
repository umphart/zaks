// models/recordModel.js
const pool = require('../config/database');

const create = async (recordData) => {
  const {
    item_name,
    weight,
    price_per_kg,
    amount,
    total_amount,
    supplier_name,
    transaction_date,
    user_id
  } = recordData;

  const query = `
    INSERT INTO records (
      item_name, 
      weight, 
      price_per_kg, 
      amount, 
      total_amount, 
      supplier_name, 
      transaction_date, 
      user_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `;

  const values = [
    item_name,
    weight,
    price_per_kg,
    amount,
    total_amount,
    supplier_name,
    transaction_date || new Date().toISOString().split('T')[0],
    user_id
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Update findAll to filter by user_id if provided
const findAll = async (filters = {}) => {
  let query = `
    SELECT * FROM records 
    WHERE 1=1
  `;
  const values = [];
  let paramCount = 0;

  // Add user_id filter if provided
  if (filters.user_id) {
    paramCount++;
    query += ` AND user_id = $${paramCount}`;
    values.push(filters.user_id);
  }

  // Add other filters...
  if (filters.item_name) {
    paramCount++;
    query += ` AND item_name ILIKE $${paramCount}`;
    values.push(`%${filters.item_name}%`);
  }

  if (filters.supplier_name) {
    paramCount++;
    query += ` AND supplier_name ILIKE $${paramCount}`;
    values.push(`%${filters.supplier_name}%`);
  }

  if (filters.start_date) {
    paramCount++;
    query += ` AND transaction_date >= $${paramCount}`;
    values.push(filters.start_date);
  }

  if (filters.end_date) {
    paramCount++;
    query += ` AND transaction_date <= $${paramCount}`;
    values.push(filters.end_date);
  }

  // Add sorting
  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);
  return result.rows;
};

// Get record by ID
const findById = async (id) => {
  const query = 'SELECT * FROM records WHERE id = $1';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Update record
const update = async (id, recordData) => {
  const {
    item_name,
    weight,
    price_per_kg,
    amount,
    total_amount,
    supplier_name,
    transaction_date
  } = recordData;

  const query = `
    UPDATE records 
    SET 
      item_name = $1, 
      weight = $2, 
      price_per_kg = $3, 
      amount = $4,
      total_amount = $5, 
      supplier_name = $6, 
      transaction_date = $7,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $8
    RETURNING *
  `;

  const values = [
    item_name,
    weight,
    price_per_kg,
    amount,
    total_amount,
    supplier_name,
    transaction_date,
    id
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Delete record
const deleteRecord = async (id) => {
  const query = 'DELETE FROM records WHERE id = $1 RETURNING *';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Get records by date range
const findByDateRange = async (startDate, endDate) => {
  const query = `
    SELECT * FROM records 
    WHERE transaction_date BETWEEN $1 AND $2 
    ORDER BY transaction_date DESC, created_at DESC
  `;
  const result = await pool.query(query, [startDate, endDate]);
  return result.rows;
};

// Process dashboard statistics
const processDashboardStats = (rows) => {
  const stats = {
    overview: {
      total_transactions: 0,
      total_weight: 0,
      total_amount: 0
    },
    items: {},
    suppliers: {}
  };

  rows.forEach(row => {
    if (!row.item_name && !row.supplier_name) {
      // Overall stats
      stats.overview = {
        total_transactions: parseInt(row.total_transactions),
        total_weight: parseFloat(row.total_weight),
        total_amount: parseFloat(row.total_amount)
      };
    } else if (row.item_name) {
      // Item stats
      stats.items[row.item_name] = {
        count: parseInt(row.item_count),
        total_weight: parseFloat(row.item_total_weight),
        total_amount: parseFloat(row.item_total_amount)
      };
    } else if (row.supplier_name) {
      // Supplier stats
      stats.suppliers[row.supplier_name] = {
        count: parseInt(row.supplier_count),
        total_amount: parseFloat(row.supplier_total_amount)
      };
    }
  });

  return stats;
};

// Get dashboard statistics
const getDashboardStats = async (startDate = null, endDate = null) => {
  let dateCondition = '';
  const values = [];

  if (startDate && endDate) {
    dateCondition = 'WHERE transaction_date BETWEEN $1 AND $2';
    values.push(startDate, endDate);
  } else if (startDate) {
    dateCondition = 'WHERE transaction_date >= $1';
    values.push(startDate);
  } else if (endDate) {
    dateCondition = 'WHERE transaction_date <= $1';
    values.push(endDate);
  }

  const query = `
    SELECT 
      COUNT(*) as total_transactions,
      COALESCE(SUM(weight), 0) as total_weight,
      COALESCE(SUM(total_amount), 0) as total_amount,
      item_name,
      COUNT(*) as item_count,
      SUM(weight) as item_total_weight,
      SUM(total_amount) as item_total_amount,
      supplier_name,
      COUNT(*) as supplier_count,
      SUM(total_amount) as supplier_total_amount
    FROM records
    ${dateCondition}
    GROUP BY GROUPING SETS (
      (),
      (item_name),
      (supplier_name)
    )
  `;

  const result = await pool.query(query, values);
  return processDashboardStats(result.rows);
};

// Get recent transactions
const getRecentTransactions = async (limit = 10) => {
  const query = `
    SELECT * FROM records 
    ORDER BY created_at DESC 
    LIMIT $1
  `;
  const result = await pool.query(query, [limit]);
  return result.rows;
};

module.exports = {
  create,
  findAll,
  findById,
  update,
  delete: deleteRecord,
  findByDateRange,
  getDashboardStats,
  getRecentTransactions
};