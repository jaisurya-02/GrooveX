const Member = require('../models/Member');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');

exports.getAnalytics = async (req, res) => {
  try {
    const totalMembers = await Member.countDocuments({});
    const activeMembers = await Member.countDocuments({ status: 'active' });
    
    const now = new Date();
    const upcomingEvents = await Event.countDocuments({ date: { $gte: now } });
    const completedEvents = await Event.countDocuments({ date: { $lt: now } });
    
    const totalRegistrations = await Registration.countDocuments({});
    
    // Calculate participation rate: % of members with at least 1 performance
    const activePerformerCount = await Member.countDocuments({ performanceCount: { $gt: 0 } });
    const participationRate = totalMembers > 0 
      ? Math.round((activePerformerCount / totalMembers) * 100) 
      : 0;

    // Get most active members
    const mostActiveMembers = await Member.find({ status: 'active' })
      .populate('user', 'name email avatar')
      .sort({ performanceCount: -1 })
      .limit(5);

    // Chart 1: Member Growth by Joined Year
    const memberGrowth = await Member.aggregate([
      {
        $group: {
          _id: '$joinedYear',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          year: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    // Chart 2: Event Attendance (registrations per event)
    const eventAttendance = await Registration.aggregate([
      {
        $group: {
          _id: '$event',
          registrationsCount: { $sum: 1 },
          acceptedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'events',
          localField: '_id',
          foreignField: '_id',
          as: 'eventInfo'
        }
      },
      { $unwind: '$eventInfo' },
      {
        $project: {
          title: '$eventInfo.title',
          eventType: '$eventInfo.eventType',
          date: '$eventInfo.date',
          registrationsCount: 1,
          acceptedCount: 1,
          _id: 0
        }
      },
      { $sort: { date: -1 } },
      { $limit: 10 }
    ]);

    // Chart 3: Registration Trends (registrations by eventType)
    const registrationTrends = await Registration.aggregate([
      {
        $lookup: {
          from: 'events',
          localField: 'event',
          foreignField: '_id',
          as: 'eventInfo'
        }
      },
      { $unwind: '$eventInfo' },
      {
        $group: {
          _id: '$eventInfo.eventType',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          eventType: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    // Chart 4: Monthly Registrations over the past year
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const monthlyParticipation = await Registration.aggregate([
      {
        $match: {
          registeredAt: { $gte: oneYearAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$registeredAt' },
            month: { $month: '$registeredAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          year: '$_id.year',
          month: '$_id.month',
          count: 1,
          _id: 0
        }
      },
      { $sort: { year: 1, month: 1 } }
    ]);

    // Format monthly data into readable month names (e.g. "Jan", "Feb")
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedMonthly = monthlyParticipation.map(item => ({
      name: `${monthNames[item.month - 1]} ${item.year.toString().slice(-2)}`,
      registrations: item.count
    }));

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalMembers,
          activeMembers,
          upcomingEvents,
          completedEvents,
          totalRegistrations,
          participationRate
        },
        mostActiveMembers,
        charts: {
          memberGrowth,
          eventAttendance,
          registrationTrends,
          monthlyParticipation: formattedMonthly
        }
      }
    });
  } catch (error) {
    console.error('getAnalytics error:', error.message);
    res.status(500).json({ message: 'Error retrieving system analytics.' });
  }
};
