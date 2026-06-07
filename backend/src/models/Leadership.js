const mongoose = require('mongoose');

const leadershipSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  position: {
    type: String,
    required: true,
    trim: true // e.g. President, Vice President, Secretary, Choreographer
  },
  photo: {
    type: String,
    default: ''
  },
  danceStyle: {
    type: String,
    trim: true
  },
  order: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Leadership', leadershipSchema);
