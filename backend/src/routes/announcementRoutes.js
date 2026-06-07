const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { protect, restrictTo, optional } = require('../middlewares/authMiddleware');

// Get announcements (optional auth to filter member-only announcements)
router.get('/', optional, announcementController.getAnnouncements);

// Admin-only operations
router.post('/', protect, restrictTo('admin'), announcementController.createAnnouncement);
router.put('/:id', protect, restrictTo('admin'), announcementController.updateAnnouncement);
router.delete('/:id', protect, restrictTo('admin'), announcementController.deleteAnnouncement);

module.exports = router;
