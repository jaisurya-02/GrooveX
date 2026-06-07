const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { protect, restrictTo, optional } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Get list of events (role-based visibility handled internally via optional auth)
router.get('/', optional, eventController.getEvents);

// Get single event details
router.get('/:id', optional, eventController.getEventById);

// Admin-only event CRUD operations
router.post('/', protect, restrictTo('admin'), eventController.createEvent);
router.post('/upload-poster', protect, restrictTo('admin'), upload.single('poster'), eventController.uploadEventPoster);
router.put('/:id', protect, restrictTo('admin'), eventController.updateEvent);
router.delete('/:id', protect, restrictTo('admin'), eventController.deleteEvent);

module.exports = router;
