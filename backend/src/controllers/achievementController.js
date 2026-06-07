const Achievement = require('../models/Achievement');

// Fetch all achievements
exports.getAchievements = async (req, res) => {
  try {
    const list = await Achievement.find({}).sort({ date: -1, order: 1 });
    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving achievements.' });
  }
};

// Create a new achievement (Admin only)
exports.createAchievement = async (req, res) => {
  try {
    const item = new Achievement(req.body);
    await item.save();
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    res.status(400).json({ message: 'Error creating achievement.' });
  }
};

// Update achievement details (Admin only)
exports.updateAchievement = async (req, res) => {
  try {
    const item = await Achievement.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!item) return res.status(404).json({ message: 'Achievement not found.' });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    res.status(400).json({ message: 'Error updating achievement.' });
  }
};

// Delete achievement (Admin only)
exports.deleteAchievement = async (req, res) => {
  try {
    const item = await Achievement.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Achievement not found.' });
    res.status(200).json({ success: true, message: 'Achievement deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting achievement.' });
  }
};
