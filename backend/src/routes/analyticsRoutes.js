const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Get system analytics (Admin only)
router.get('/', protect, restrictTo('admin'), analyticsController.getAnalytics);

module.exports = router;
