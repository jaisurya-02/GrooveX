const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Public gallery endpoints
router.get('/', galleryController.getAlbums);

// Admin-only album setup & deletions
router.post('/', protect, restrictTo('admin'), galleryController.createAlbum);
router.delete('/:albumId', protect, restrictTo('admin'), galleryController.deleteAlbum);

// Admin image uploads (supports up to 20 files at once)
router.post(
  '/:albumId/images',
  protect,
  restrictTo('admin'),
  upload.array('images', 20),
  galleryController.uploadAlbumImages
);

// Admin-only specific image deletion
router.delete('/:albumId/images', protect, restrictTo('admin'), galleryController.deleteAlbumImage);

module.exports = router;
