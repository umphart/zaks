// routes/records.js
const express = require('express');
const router = express.Router();
const recordsController = require('../controllers/recordsController');
const validateRecord = require('../middleware/validation');

// Create a new record
router.post('/', validateRecord, recordsController.createRecord);

// Get all records
router.get('/', recordsController.getRecords);

// Get dashboard statistics
router.get('/dashboard/stats', recordsController.getDashboardStats);

// Get recent transactions
router.get('/recent', recordsController.getRecentTransactions);

// Get records by date
router.get('/date/:date', recordsController.getRecordsByDate);

// Get single record by ID
router.get('/:id', recordsController.getRecordById);

// Update record
router.put('/:id', validateRecord, recordsController.updateRecord);

// Delete record
router.delete('/:id', recordsController.deleteRecord);

module.exports = router;