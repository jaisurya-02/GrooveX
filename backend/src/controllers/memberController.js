const Member = require('../models/Member');
const User = require('../models/User');
const { cloudinary, cloudinaryEnabled } = require('../config/cloudinary');
const fs = require('fs');

// Get all active member profiles (Public Showcase)
exports.getMembers = async (req, res) => {
  try {
    const { search, year, department, style } = req.query;
    
    let userFilter = {};
    if (search) {
      userFilter.name = { $regex: search, $options: 'i' };
    }

    // Build the query
    let memberFilter = { status: 'active' };
    if (year) memberFilter.year = year;
    if (department) memberFilter.department = department;
    if (style) memberFilter.danceStyles = style; // Matches if style exists in array

    // If searching by name, we first find matching users
    let userIds = [];
    if (search) {
      const users = await User.find(userFilter).select('_id');
      userIds = users.map(u => u._id);
      memberFilter.user = { $in: userIds };
    }

    const members = await Member.find(memberFilter)
      .populate('user', 'name email avatar role')
      .sort({ joinedYear: -1, performanceCount: -1 });

    res.status(200).json({ success: true, count: members.length, data: members });
  } catch (error) {
    console.error('getMembers error:', error.message);
    res.status(500).json({ message: 'Error retrieving team members.' });
  }
};

// Create a member profile (Admin only)
exports.createMemberProfile = async (req, res) => {
  const { email, name, rollNumber, department, year, danceStyles, joinedYear, achievements, performanceCount, profileImage } = req.body;

  try {
    // 1. Check or create User
    let user = await User.findOne({ email });
    if (!user) {
      // Create new user record
      user = new User({
        name,
        email,
        firebaseUid: `manual-${Math.random().toString(36).substring(7)}`,
        role: 'member',
        avatar: profileImage || ''
      });
      await user.save();
    } else {
      // Elevate role if they exist
      if (user.role === 'student') {
        user.role = 'member';
        await user.save();
      }
    }

    // 2. Check if Member document already exists
    let member = await Member.findOne({ user: user._id });
    if (member) {
      return res.status(400).json({ message: 'Member profile already exists for this email.' });
    }

    member = new Member({
      user: user._id,
      rollNumber,
      department,
      year,
      danceStyles: danceStyles || [],
      joinedYear: joinedYear || new Date().getFullYear(),
      achievements: achievements || [],
      performanceCount: performanceCount || 0,
      profileImage: profileImage || user.avatar || ''
    });

    await member.save();
    const populatedMember = await Member.findById(member._id).populate('user', 'name email avatar role');
    res.status(201).json({ success: true, data: populatedMember });
  } catch (error) {
    console.error('createMemberProfile error:', error.message);
    res.status(500).json({ message: 'Error creating member profile.' });
  }
};

// Update a member profile (Member updating self OR Admin updating any)
exports.updateMemberProfile = async (req, res) => {
  try {
    const memberId = req.params.id;
    const member = await Member.findById(memberId).populate('user');
    
    if (!member) {
      return res.status(404).json({ message: 'Member profile not found.' });
    }

    // Authorization check: Only Admin or the Member themselves can edit
    const isSelf = req.user._id.toString() === member.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: You can only edit your own profile.' });
    }

    const {
      name, // update in User collection
      rollNumber,
      department,
      year,
      danceStyles,
      profileImage,
      // Admin only fields
      joinedYear,
      achievements,
      performanceCount,
      status
    } = req.body;

    // Update User model fields if provided and authorized
    const userUpdates = {};
    if (name && (isSelf || isAdmin)) {
      userUpdates.name = name;
    }
    if (profileImage && (isSelf || isAdmin)) {
      userUpdates.avatar = profileImage;
    }
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(member.user._id, userUpdates);
    }

    // Apply updates to member profile
    if (rollNumber) member.rollNumber = rollNumber;
    if (department) member.department = department;
    if (year) member.year = year;
    if (danceStyles) member.danceStyles = danceStyles;
    if (profileImage) member.profileImage = profileImage;

    // Apply Admin-only updates
    if (isAdmin) {
      if (joinedYear !== undefined) member.joinedYear = joinedYear;
      if (achievements !== undefined) member.achievements = achievements;
      if (performanceCount !== undefined) member.performanceCount = performanceCount;
      if (status) {
        member.status = status;
        // If set to inactive, should we downgrade user role? Optional. Let's keep role as member or student
      }
    }

    await member.save();
    
    const updatedMember = await Member.findById(memberId).populate('user', 'name email avatar role');
    res.status(200).json({ success: true, data: updatedMember });
  } catch (error) {
    console.error('updateMemberProfile error:', error.message);
    res.status(500).json({ message: 'Error updating member profile.' });
  }
};

// Delete a member profile (Admin only)
exports.deleteMember = async (req, res) => {
  try {
    const memberId = req.params.id;
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found.' });
    }

    // Downgrade associated user role back to student
    await User.findByIdAndUpdate(member.user, { role: 'student' });
    
    // Remove member document
    await Member.findByIdAndDelete(memberId);

    res.status(200).json({ success: true, message: 'Member profile deleted and user role downgraded to student.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting member profile.' });
  }
};

// Upload single member avatar/profile image
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    let imageUrl = '';
    if (cloudinaryEnabled) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'groovex_avatars'
        });
        imageUrl = result.secure_url;
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Cloudinary avatar upload error:', err.message);
        const serverUrl = `${req.protocol}://${req.get('host')}`;
        imageUrl = `${serverUrl}/uploads/${req.file.filename}`;
      }
    } else {
      const serverUrl = `${req.protocol}://${req.get('host')}`;
      imageUrl = `${serverUrl}/uploads/${req.file.filename}`;
    }

    res.status(200).json({ success: true, url: imageUrl });
  } catch (error) {
    console.error('uploadAvatar error:', error.message);
    res.status(500).json({ message: 'Error uploading avatar.' });
  }
};
