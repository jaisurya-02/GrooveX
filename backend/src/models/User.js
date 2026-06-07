const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[a-zA-Z0-9._%+-]+@sece\.ac\.in$/.test(v);
      },
      message: props => `${props.value} is not a valid college email! Must end with @sece.ac.in`
    }
  },
  role: {
    type: String,
    enum: ['student', 'member', 'admin'],
    default: 'student'
  },
  firebaseUid: {
    type: String,
    required: true,
    unique: true
  },
  avatar: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
