const express = require('express');
const router = express.Router();
const leadershipController = require('../controllers/leadershipController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public listing
router.get('/', leadershipController.getLeadership);

// Admin-only management
router.post('/', protect, restrictTo('admin'), leadershipController.createLeadership);
router.put('/:id', protect, restrictTo('admin'), leadershipController.updateLeadership);
router.delete('/:id', protect, restrictTo('admin'), leadershipController.deleteLeadership);

module.exports = router;
