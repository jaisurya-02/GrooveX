const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Public route to view team members
router.get('/', memberController.getMembers);

// Admin manual addition of a member
router.post('/', protect, restrictTo('admin'), memberController.createMemberProfile);

// Route for members to upload their profile avatar
router.post('/upload-avatar', protect, upload.single('avatar'), memberController.uploadAvatar);

// Self-update or Admin-update of a profile
router.put('/:id', protect, memberController.updateMemberProfile);

// Admin deletion of a member profile
router.delete('/:id', protect, restrictTo('admin'), memberController.deleteMember);

module.exports = router;
