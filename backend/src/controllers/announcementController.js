const Announcement = require('../models/Announcement');

// Retrieve announcements based on role-based visibility
exports.getAnnouncements = async (req, res) => {
  try {
    const userRole = req.user ? req.user.role : 'visitor';
    
    let query = {};
    if (userRole === 'visitor' || userRole === 'student') {
      query.visibility = 'public';
    }
    // Members and admins see both public and internal/member visibility

    const announcements = await Announcement.find(query)
      .populate('author', 'name role avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: announcements.length, data: announcements });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving announcements.' });
  }
};

// Create a new announcement (Admin only)
exports.createAnnouncement = async (req, res) => {
  const { title, content, category, visibility } = req.body;
  try {
    const announcement = new Announcement({
      title,
      content,
      category: category || 'General',
      visibility: visibility || 'public',
      author: req.user._id
    });
    
    await announcement.save();
    const populated = await Announcement.findById(announcement._id).populate('author', 'name role avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ message: 'Failed to create announcement. Check fields.' });
  }
};

// Update an announcement (Admin only)
exports.updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found.' });
    }
    res.status(200).json({ success: true, data: announcement });
  } catch (error) {
    res.status(400).json({ message: 'Failed to update announcement.' });
  }
};

// Delete an announcement (Admin only)
exports.deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found.' });
    }
    res.status(200).json({ success: true, message: 'Announcement deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete announcement.' });
  }
};
