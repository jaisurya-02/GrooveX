const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  poster: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: true
  },
  venue: {
    type: String,
    required: true,
    trim: true
  },
  registrationDeadline: {
    type: Date,
    required: true
  },
  participantLimit: {
    type: Number,
    default: 0 // 0 means unlimited
  },
  eventType: {
    type: String,
    enum: [
      'Auditions',
      'Freshers Prelims',
      'Workshops',
      'Competitions',
      'Practice',
      'Meeting',
      'Rehearsal',
      'Selection Round',
      'Celebration',
      'Flashmob'
    ],
    required: true
  },
  visibility: {
    type: String,
    enum: ['public', 'internal'],
    required: true
  },
  requirements: {
    type: String,
    default: ''
  },
  danceStylesNeeded: [{
    type: String,
    trim: true
  }],
  isPublished: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Event', eventSchema);
