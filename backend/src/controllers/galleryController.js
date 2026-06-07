const Gallery = require('../models/Gallery');
const { cloudinary, cloudinaryEnabled } = require('../config/cloudinary');
const fs = require('fs');

// Fetch all albums
exports.getAlbums = async (req, res) => {
  try {
    const albums = await Gallery.find({}).sort({ date: -1 });
    res.status(200).json({ success: true, count: albums.length, data: albums });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving gallery albums.' });
  }
};

// Create a new album
exports.createAlbum = async (req, res) => {
  const { albumName, description, date } = req.body;
  try {
    const album = new Gallery({
      albumName,
      description,
      date: date || new Date(),
      images: []
    });
    await album.save();
    res.status(201).json({ success: true, data: album });
  } catch (error) {
    res.status(400).json({ message: 'Failed to create album. Verify required fields.' });
  }
};

// Upload multiple images to an album (Admin only)
exports.uploadAlbumImages = async (req, res) => {
  try {
    const album = await Gallery.findById(req.params.albumId);
    if (!album) {
      // Clean up uploaded files if album not found
      if (req.files) {
        req.files.forEach(file => fs.unlinkSync(file.path));
      }
      return res.status(404).json({ message: 'Album not found.' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded.' });
    }

    const imageUrls = [];

    for (const file of req.files) {
      if (cloudinaryEnabled) {
        try {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'groovex_gallery'
          });
          imageUrls.push(result.secure_url);
          
          // Delete local file after successful upload to Cloudinary
          fs.unlinkSync(file.path);
        } catch (uploadError) {
          console.error('Cloudinary upload error:', uploadError.message);
          // Fall back to serving locally if Cloudinary fails during active run
          const serverUrl = `${req.protocol}://${req.get('host')}`;
          imageUrls.push(`${serverUrl}/uploads/${file.filename}`);
        }
      } else {
        // Fallback to local server serving static files
        const serverUrl = `${req.protocol}://${req.get('host')}`;
        imageUrls.push(`${serverUrl}/uploads/${file.filename}`);
      }
    }

    // Append new images to the album
    album.images = [...album.images, ...imageUrls];
    
    // Set cover image if none exists
    if (!album.coverImage && album.images.length > 0) {
      album.coverImage = album.images[0];
    }

    await album.save();
    res.status(200).json({ success: true, data: album });
  } catch (error) {
    console.error('uploadAlbumImages error:', error.message);
    res.status(500).json({ message: 'Error uploading gallery photos.' });
  }
};

// Delete specific photo from album
exports.deleteAlbumImage = async (req, res) => {
  const { imageUrl } = req.body;
  try {
    const album = await Gallery.findById(req.params.albumId);
    if (!album) {
      return res.status(404).json({ message: 'Album not found.' });
    }

    album.images = album.images.filter(img => img !== imageUrl);
    
    // Reset cover image if deleted image was the cover
    if (album.coverImage === imageUrl) {
      album.coverImage = album.images.length > 0 ? album.images[0] : '';
    }

    await album.save();

    // If Cloudinary URL and Cloudinary is active, we could delete it from Cloudinary,
    // but for simplicity and safety, we focus on DB sync first.
    res.status(200).json({ success: true, message: 'Image removed from album.', data: album });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting image.' });
  }
};

// Delete entire album
exports.deleteAlbum = async (req, res) => {
  try {
    const album = await Gallery.findByIdAndDelete(req.params.albumId);
    if (!album) {
      return res.status(404).json({ message: 'Album not found.' });
    }
    res.status(200).json({ success: true, message: 'Album deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete album.' });
  }
};
