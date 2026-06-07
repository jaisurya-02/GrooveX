const User = require('../models/User');
const Member = require('../models/Member');

// Login or register user
// Called after protect middleware verifies the ID token
exports.login = async (req, res) => {
  try {
    let user = req.user;

    // If user doesn't exist, create profile
    if (!user && req.tempUser) {
      const { name, email, firebaseUid, avatar } = req.tempUser;

      // Assign admin role if first user or if email starts with admin
      const isFirstUser = (await User.countDocuments({})) === 0;
      const isAdminEmail = email.startsWith('admin@');
      const role = (isFirstUser || isAdminEmail) ? 'admin' : 'student';

      user = new User({
        name,
        email,
        firebaseUid,
        avatar,
        role
      });

      await user.save();
      console.log(`Created new user: ${email} with role: ${role}`);
    }

    // Load member details if role is member or admin
    let memberDetails = null;
    if (user.role === 'member' || user.role === 'admin') {
      memberDetails = await Member.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        firebaseUid: user.firebaseUid,
        avatar: user.avatar,
        createdAt: user.createdAt
      },
      member: memberDetails
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Error logging in / synchronizing user profile.' });
  }
};

// Fetch current user details
exports.getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User profile not synchronized.' });
    }

    let memberDetails = null;
    if (req.user.role === 'member' || req.user.role === 'admin') {
      memberDetails = await Member.findOne({ user: req.user._id });
    }

    res.status(200).json({
      success: true,
      user: req.user,
      member: memberDetails
    });
  } catch (error) {
    console.error('getMe error:', error.message);
    res.status(500).json({ message: 'Error fetching profile.' });
  }
};

// Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users.' });
  }
};

// Update user role (Admin only)
exports.updateUserRole = async (req, res) => {
  const { role } = req.body;
  if (!['student', 'member', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role specified.' });
  }

  try {
    const userToUpdate = await User.findById(req.params.id);
    if (!userToUpdate) {
      return res.status(404).json({ message: 'User not found.' });
    }

    userToUpdate.role = role;
    await userToUpdate.save();

    // If promoted to member and has no member document, create one
    if (role === 'member' || role === 'admin') {
      const existingMember = await Member.findOne({ user: userToUpdate._id });
      if (!existingMember) {
        const newMember = new Member({
          user: userToUpdate._id,
          rollNumber: 'TEMP-' + Math.floor(1000 + Math.random() * 9000),
          department: 'General',
          year: 'I',
          danceStyles: [],
          joinedYear: new Date().getFullYear(),
          profileImage: userToUpdate.avatar || ''
        });
        await newMember.save();
      }
    }

    res.status(200).json({ 
      success: true, 
      message: `User role updated to ${role} successfully.`,
      data: userToUpdate
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user role.' });
  }
};
