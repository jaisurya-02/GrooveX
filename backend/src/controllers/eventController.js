const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { cloudinary, cloudinaryEnabled } = require('../config/cloudinary');
const fs = require('fs');

// Get all events (filtered by visibility role & schedule)
exports.getEvents = async (req, res) => {
  try {
    const { type, timeline, visibility } = req.query;

    const userRole = req.user ? req.user.role : 'visitor';
    
    // Visibility query: visitors and students only see public and published events.
    // Members and Admins can see public and internal.
    let query = {};
    
    if (userRole === 'visitor' || userRole === 'student') {
      query.visibility = 'public';
      query.isPublished = true;
    } else {
      // member or admin can see all
      if (visibility) {
        query.visibility = visibility;
      }
    }

    // Filter by Event Type
    if (type) {
      query.eventType = type;
    }

    // Filter by timeline (upcoming vs completed)
    const now = new Date();
    if (timeline === 'upcoming') {
      query.date = { $gte: now };
    } else if (timeline === 'completed') {
      query.date = { $lt: now };
    }

    const events = await Event.find(query).sort({ date: 1 });
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    console.error('getEvents error:', error.message);
    res.status(500).json({ message: 'Error retrieving events.' });
  }
};

// Get single event by ID
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Role-based visibility check
    const userRole = req.user ? req.user.role : 'visitor';
    if ((userRole === 'visitor' || userRole === 'student') && event.visibility === 'internal') {
      return res.status(403).json({ message: 'Access denied to this internal event.' });
    }

    // Include registration statistics if requester is an admin
    let stats = null;
    if (userRole === 'admin') {
      const registrationsCount = await Registration.countDocuments({ event: event._id });
      const acceptedCount = await Registration.countDocuments({ event: event._id, status: 'accepted' });
      stats = { registrationsCount, acceptedCount };
    }

    res.status(200).json({ success: true, data: event, stats });
  } catch (error) {
    console.error('getEventById error:', error.message);
    res.status(500).json({ message: 'Error retrieving event detail.' });
  }
};

// Create a new event (Admin only)
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      poster,
      date,
      venue,
      registrationDeadline,
      participantLimit,
      eventType,
      visibility,
      requirements,
      danceStylesNeeded,
      isPublished
    } = req.body;

    const event = new Event({
      title,
      description,
      poster: poster || '',
      date,
      venue,
      registrationDeadline,
      participantLimit: participantLimit || 0,
      eventType,
      visibility,
      requirements: requirements || '',
      danceStylesNeeded: danceStylesNeeded || [],
      isPublished: isPublished !== undefined ? isPublished : true
    });

    await event.save();
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    console.error('createEvent error:', error.message);
    res.status(400).json({ message: 'Failed to create event. Check required fields.' });
  }
};

// Update event details (Admin only)
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: updatedEvent });
  } catch (error) {
    console.error('updateEvent error:', error.message);
    res.status(400).json({ message: 'Failed to update event.' });
  }
};

// Delete event (Admin only)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Delete associated registrations
    await Registration.deleteMany({ event: event._id });
    
    // Delete the event
    await Event.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Event and associated registrations deleted successfully.' });
  } catch (error) {
    console.error('deleteEvent error:', error.message);
    res.status(500).json({ message: 'Failed to delete event.' });
  }
};

// Upload single event poster
exports.uploadEventPoster = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    let imageUrl = '';
    if (cloudinaryEnabled) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'groovex_posters'
        });
        imageUrl = result.secure_url;
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Cloudinary poster upload error:', err.message);
        const serverUrl = `${req.protocol}://${req.get('host')}`;
        imageUrl = `${serverUrl}/uploads/${req.file.filename}`;
      }
    } else {
      const serverUrl = `${req.protocol}://${req.get('host')}`;
      imageUrl = `${serverUrl}/uploads/${req.file.filename}`;
    }

    res.status(200).json({ success: true, url: imageUrl });
  } catch (error) {
    console.error('uploadEventPoster error:', error.message);
    res.status(500).json({ message: 'Error uploading event poster.' });
  }
};
