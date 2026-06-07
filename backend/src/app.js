const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

// Initialize Express App
const app = express();

// Connect to MongoDB
connectDB();

// CORS configuration (allow requests from localhost frontends or vercel deployments)
app.use(cors({
  origin: '*', // Allow all for convenience, restrict in production .env
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middlewares
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads folder (for local image upload fallbacks)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes mapping
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/registrations', require('./routes/registrationRoutes'));
app.use('/api/gallery', require('./routes/galleryRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/leadership', require('./routes/leadershipRoutes'));
app.use('/api/achievements', require('./routes/achievementRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// Welcome route
app.get('/', (req, res) => {
  res.status(200).json({ 
    message: 'Welcome to the GrooveX API Service!',
    status: 'online',
    firebase: require('./config/firebase').firebaseEnabled ? 'enabled' : 'mock-mode'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // Handle Multer upload errors gracefully
  if (err.name === 'MulterError') {
    let message = 'File upload error.';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'One or more files are too large. Maximum size allowed is 25MB per file.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Too many files uploaded. Limit is 20 files.';
    } else {
      message = err.message;
    }
    return res.status(400).json({
      success: false,
      message
    });
  }

  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({ 
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`GrooveX Server is running on port ${PORT}...`);
});
