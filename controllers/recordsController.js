// controllers/recordsController.js
const RecordModel = require('../models/recordModel');

// Create new record
const createRecord = async (req, res) => {
  try {
    const {
      item_name,
      weight,
      price_per_kg,
      amount,
      supplier_name,
      transaction_date
    } = req.body;

    // Calculate total amount based on item type
    let finalPricePerKg, finalAmount, total_amount;
    
    if (item_name === 'Pot') {
      // For Pot, use amount directly
      finalPricePerKg = 0;
      finalAmount = parseFloat(amount) || 0;
      total_amount = finalAmount;
    } else {
      // For other items, use weight * price per kg
      finalPricePerKg = parseFloat(price_per_kg);
      finalAmount = 0;
      total_amount = parseFloat(weight) * finalPricePerKg;
    }

    const recordData = {
      item_name,
      weight: parseFloat(weight),
      price_per_kg: finalPricePerKg,
      amount: finalAmount,
      total_amount,
      supplier_name,
      transaction_date
    };

    const newRecord = await RecordModel.create(recordData);

    res.status(201).json({
      success: true,
      message: 'Record created successfully',
      data: newRecord
    });
  } catch (error) {
    console.error('Create record error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating record',
      error: error.message
    });
  }
};

// Get all records
const getRecords = async (req, res) => {
  try {
    const {
      item_name,
      supplier_name,
      start_date,
      end_date,
      page = 1,
      limit = 50
    } = req.query;

    const filters = {};
    if (item_name) filters.item_name = item_name;
    if (supplier_name) filters.supplier_name = supplier_name;
    if (start_date) filters.start_date = start_date;
    if (end_date) filters.end_date = end_date;

    const records = await RecordModel.findAll(filters);

    res.json({
      success: true,
      data: records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: records.length
      }
    });
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching records',
      error: error.message
    });
  }
};

// Get record by ID
const getRecordById = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await RecordModel.findById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Get record error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching record',
      error: error.message
    });
  }
};

// Update record
const updateRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      item_name,
      weight,
      price_per_kg,
      amount,
      supplier_name,
      transaction_date
    } = req.body;

    // Check if record exists
    const existingRecord = await RecordModel.findById(id);
    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Calculate total amount based on item type
    let finalPricePerKg, finalAmount, total_amount;
    
    if (item_name === 'Pot') {
      // For Pot, use amount directly
      finalPricePerKg = 0;
      finalAmount = parseFloat(amount) || 0;
      total_amount = finalAmount;
    } else {
      // For other items, use weight * price per kg
      finalPricePerKg = parseFloat(price_per_kg);
      finalAmount = 0;
      total_amount = parseFloat(weight) * finalPricePerKg;
    }

    const recordData = {
      item_name,
      weight: parseFloat(weight),
      price_per_kg: finalPricePerKg,
      amount: finalAmount,
      total_amount,
      supplier_name,
      transaction_date
    };

    const updatedRecord = await RecordModel.update(id, recordData);

    res.json({
      success: true,
      message: 'Record updated successfully',
      data: updatedRecord
    });
  } catch (error) {
    console.error('Update record error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating record',
      error: error.message
    });
  }
};

// Delete record
const deleteRecord = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if record exists
    const existingRecord = await RecordModel.findById(id);
    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    await RecordModel.delete(id);

    res.json({
      success: true,
      message: 'Record deleted successfully'
    });
  } catch (error) {
    console.error('Delete record error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting record',
      error: error.message
    });
  }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const stats = await RecordModel.getDashboardStats(start_date, end_date);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// Get recent transactions
const getRecentTransactions = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const transactions = await RecordModel.getRecentTransactions(parseInt(limit));

    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Recent transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent transactions',
      error: error.message
    });
  }
};

// Get records by date
const getRecordsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const records = await RecordModel.findByDateRange(date, date);

    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('Records by date error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching records for date',
      error: error.message
    });
  }
};

module.exports = {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
  getDashboardStats,
  getRecentTransactions,
  getRecordsByDate
};