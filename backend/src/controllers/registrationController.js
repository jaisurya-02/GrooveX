const Registration = require('../models/Registration');
const Event = require('../models/Event');
const User = require('../models/User');
const Member = require('../models/Member');

// Register for an event
exports.registerForEvent = async (req, res) => {
  const { eventId, rollNumber, department, year, phoneNumber, danceStyle, previousExperience } = req.body;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Role-based visibility check
    if (event.visibility === 'internal' && req.user.role === 'student') {
      return res.status(403).json({ message: 'Only members can register for internal events.' });
    }

    // Check registration deadline
    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed.' });
    }

    // Check duplicate registration
    const existingRegistration = await Registration.findOne({ event: eventId, user: req.user._id });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You are already registered for this event.' });
    }

    // Check participant limit
    if (event.participantLimit > 0) {
      const currentCount = await Registration.countDocuments({ event: eventId });
      if (currentCount >= event.participantLimit) {
        return res.status(400).json({ message: 'Event registration is full.' });
      }
    }

    const autoAccept = req.user.role === 'member' || req.user.role === 'admin';
    const registration = new Registration({
      event: eventId,
      user: req.user._id,
      name: req.user.name,
      rollNumber,
      department,
      year,
      phoneNumber,
      danceStyle,
      previousExperience: previousExperience || '',
      status: autoAccept ? 'accepted' : 'pending'
    });

    await registration.save();
    res.status(201).json({ success: true, message: 'Successfully registered for event.', data: registration });
  } catch (error) {
    console.error('registerForEvent error:', error.message);
    res.status(500).json({ message: 'Registration failed. Please verify details.' });
  }
};

// Get calling user's registration history
exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event', 'title date venue eventType poster')
      .sort({ registeredAt: -1 });

    res.status(200).json({ success: true, data: registrations });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving your registration history.' });
  }
};

// Get registrations for a specific event (Admin sees all; Member sees only accepted if they are registered)
exports.getEventRegistrations = async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  try {
    if (userRole === 'admin') {
      const registrations = await Registration.find({ event: eventId })
        .populate('user', 'name email avatar')
        .sort({ registeredAt: -1 });
      return res.status(200).json({ success: true, count: registrations.length, data: registrations });
    }

    if (userRole === 'member') {
      const isUserRegistered = await Registration.findOne({ event: eventId, user: userId });
      if (!isUserRegistered) {
        return res.status(403).json({ message: 'Forbidden: You must be registered for this event to see other participants.' });
      }

      // Members only see other accepted/active participants
      const registrations = await Registration.find({ event: eventId, status: 'accepted' })
        .populate('user', 'name email avatar')
        .sort({ registeredAt: -1 });
      return res.status(200).json({ success: true, count: registrations.length, data: registrations });
    }

    return res.status(403).json({ message: 'Forbidden: Only members registered for this event can view participants.' });
  } catch (error) {
    console.error('getEventRegistrations error:', error.message);
    res.status(500).json({ message: 'Error retrieving event registrations.' });
  }
};

// Update registration status (Admin only)
// Incorporates the core rule: accepting an audition registration promotes student to member
exports.updateRegistrationStatus = async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value.' });
  }

  try {
    const registration = await Registration.findById(req.params.id)
      .populate('event')
      .populate('user');
      
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    registration.status = status;
    await registration.save();

    // Trigger Audition-to-Member promotion rule
    if (registration.event.eventType === 'Auditions' && status === 'accepted') {
      const applicantUser = registration.user;
      
      // 1. Promote User Role to member (if it was student)
      if (applicantUser.role === 'student') {
        await User.findByIdAndUpdate(applicantUser._id, { role: 'member' });
        console.log(`Promoted user ${applicantUser.email} to 'member' role after audition acceptance.`);
      }

      // 2. Initialize Member document if it doesn't exist
      const existingMember = await Member.findOne({ user: applicantUser._id });
      if (!existingMember) {
        const newMember = new Member({
          user: applicantUser._id,
          rollNumber: registration.rollNumber,
          department: registration.department,
          year: registration.year,
          danceStyles: [registration.danceStyle],
          joinedYear: new Date().getFullYear(),
          profileImage: applicantUser.avatar || '',
          status: 'active'
        });
        await newMember.save();
        console.log(`Created member profile for ${applicantUser.name} automatically.`);
      } else {
        // Update details if they were blank
        existingMember.status = 'active';
        if (!existingMember.danceStyles.includes(registration.danceStyle)) {
          existingMember.danceStyles.push(registration.danceStyle);
        }
        await existingMember.save();
      }
    }

    res.status(200).json({ 
      success: true, 
      message: `Registration status updated to ${status} successfully.`,
      data: registration
    });
  } catch (error) {
    console.error('updateRegistrationStatus error:', error.message);
    res.status(500).json({ message: 'Error updating registration status.' });
  }
};

// Cancel / remove registration (User cancels self OR Admin cancels any)
exports.cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    // Authorization: Only the user who registered or an admin can delete it
    const isSelf = req.user._id.toString() === registration.user.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: You can only cancel your own registrations.' });
    }

    await Registration.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Registration cancelled successfully.' });
  } catch (error) {
    console.error('cancelRegistration error:', error.message);
    res.status(500).json({ message: 'Error cancelling registration.' });
  }
};
