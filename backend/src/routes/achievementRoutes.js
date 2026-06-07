const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievementController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public listing
router.get('/', achievementController.getAchievements);

// Admin-only management
router.post('/', protect, restrictTo('admin'), achievementController.createAchievement);
router.put('/:id', protect, restrictTo('admin'), achievementController.updateAchievement);
router.delete('/:id', protect, restrictTo('admin'), achievementController.deleteAchievement);

module.exports = router;
