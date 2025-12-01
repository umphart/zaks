// routes/auth.js
const express = require('express');
const router = express.Router();

// Import controllers
const authController = require('../controllers/authController');

// Import middleware
const { auth, requireAdmin } = require('../middleware/auth');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/check-admin', authController.checkAdminExists);

// Protected routes
router.get('/me', auth, authController.getCurrentUser);

module.exports = router;