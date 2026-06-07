const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Student / Member event registrations
router.post('/', protect, registrationController.registerForEvent);
router.get('/my', protect, registrationController.getMyRegistrations);
router.delete('/:id', protect, registrationController.cancelRegistration);

// Admin / Member operations for managing or viewing participants
router.get('/event/:eventId', protect, registrationController.getEventRegistrations);
router.patch('/:id/status', protect, restrictTo('admin'), registrationController.updateRegistrationStatus);

module.exports = router;
