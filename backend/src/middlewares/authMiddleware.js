const { admin, firebaseEnabled } = require('../config/firebase');
const User = require('../models/User');

// Helper to extract token from Authorization header
const extractToken = (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

// Protect middleware: requires authentication
const protect = async (req, res, next) => {
  let token = extractToken(req);

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    let decodedToken;
    let firebaseUid;
    let email;
    let name;

    // Check for mock token first
    if (token.startsWith('mock-uid:')) {
      const parts = token.split(':');
      firebaseUid = parts[1];
      // Extract optional email and name from mock token (format mock-uid:uid:email:name)
      email = parts[2] || `${firebaseUid}@sece.ac.in`;
      name = parts[3] || firebaseUid.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      
      decodedToken = { uid: firebaseUid, email, name };
    } else {
      // Production Firebase verification
      if (!firebaseEnabled) {
        return res.status(401).json({ message: 'Firebase is disabled, but a non-mock token was provided.' });
      }
      decodedToken = await admin.auth().verifyIdToken(token);
      firebaseUid = decodedToken.uid;
      email = decodedToken.email;
      name = decodedToken.name || 'Student';
    }

    // Email validation (must be college domain)
    if (!email || !email.endsWith('@sece.ac.in')) {
      return res.status(403).json({ message: 'Access denied: Must use college email (@sece.ac.in)' });
    }

    // Find user in database
    let user = await User.findOne({ firebaseUid });

    // If user doesn't exist, we might be hitting /api/auth/login to register/sign-in
    // We attach temporary registration info to req so that login controller can create the user
    if (!user) {
      req.tempUser = {
        firebaseUid,
        email,
        name,
        avatar: decodedToken.picture || ''
      };
    } else {
      req.user = user;
    }

    next();
  } catch (error) {
    console.error('Auth verification error:', error.message);
    res.status(401).json({ message: 'Not authorized, token validation failed' });
  }
};

// Restrict to roles middleware
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user profile not loaded' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Forbidden: Role '${req.user.role}' is not authorized to access this resource` 
      });
    }
    next();
  };
};

// Optional auth middleware: sets req.user if token is present and valid, but doesn't block if not
const optional = async (req, res, next) => {
  let token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    let firebaseUid;
    if (token.startsWith('mock-uid:')) {
      firebaseUid = token.split(':')[1];
    } else if (firebaseEnabled) {
      const decodedToken = await admin.auth().verifyIdToken(token);
      firebaseUid = decodedToken.uid;
    }

    if (firebaseUid) {
      const user = await User.findOne({ firebaseUid });
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // Fail silently for optional auth
    next();
  }
};

module.exports = {
  protect,
  restrictTo,
  optional
};
