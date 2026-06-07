const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public route to trigger Google Sync/Login (middleware handles token, controller handles DB sync)
router.post('/login', protect, authController.login);

// Fetch current user details
router.get('/me', protect, authController.getMe);

// Admin-only user list
router.get('/users', protect, restrictTo('admin'), authController.getAllUsers);

// Admin-only role updates
router.patch('/users/:id/role', protect, restrictTo('admin'), authController.updateUserRole);

module.exports = router;
