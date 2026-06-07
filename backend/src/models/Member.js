const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  rollNumber: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: String,
    required: true, // e.g., 'I', 'II', 'III', 'IV'
    trim: true
  },
  danceStyles: [{
    type: String,
    trim: true
  }],
  joinedYear: {
    type: Number,
    required: true,
    default: () => new Date().getFullYear()
  },
  achievements: [{
    type: String,
    trim: true
  }],
  performanceCount: {
    type: Number,
    default: 0
  },
  profileImage: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
});

module.exports = mongoose.model('Member', memberSchema);
