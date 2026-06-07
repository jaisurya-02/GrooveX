const Leadership = require('../models/Leadership');

// Get all leadership members
exports.getLeadership = async (req, res) => {
  try {
    const list = await Leadership.find({}).sort({ order: 1 });
    res.status(200).json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving leadership profiles.' });
  }
};

// Create a new leadership card (Admin only)
exports.createLeadership = async (req, res) => {
  try {
    const card = new Leadership(req.body);
    await card.save();
    res.status(201).json({ success: true, data: card });
  } catch (error) {
    res.status(400).json({ message: 'Error creating leadership profile.' });
  }
};

// Update leadership details (Admin only)
exports.updateLeadership = async (req, res) => {
  try {
    const card = await Leadership.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!card) return res.status(404).json({ message: 'Profile not found.' });
    res.status(200).json({ success: true, data: card });
  } catch (error) {
    res.status(400).json({ message: 'Error updating leadership profile.' });
  }
};

// Delete leadership card (Admin only)
exports.deleteLeadership = async (req, res) => {
  try {
    const card = await Leadership.findByIdAndDelete(req.params.id);
    if (!card) return res.status(404).json({ message: 'Profile not found.' });
    res.status(200).json({ success: true, message: 'Leadership profile deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting profile.' });
  }
};
