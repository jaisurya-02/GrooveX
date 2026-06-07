const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Member = require('./models/Member');
const Event = require('./models/Event');
const Registration = require('./models/Registration');
const Gallery = require('./models/Gallery');
const Announcement = require('./models/Announcement');
const Leadership = require('./models/Leadership');
const Achievement = require('./models/Achievement');

const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/groovex';

const seedData = async () => {
  try {
    console.log(`Connecting to database for seeding at: ${mongoURI}`);
    await mongoose.connect(mongoURI);
    console.log('Connected to DB. Clearing collections...');

    // Clear old data
    await User.deleteMany({});
    await Member.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    await Gallery.deleteMany({});
    await Announcement.deleteMany({});
    await Leadership.deleteMany({});
    await Achievement.deleteMany({});

    console.log('Collections cleared. Inserting Seed Data...');

    // 1. Seed Users
    const users = await User.insertMany([
      {
        name: 'Keerthi Raja (Admin)',
        email: 'admin@sece.ac.in',
        role: 'admin',
        firebaseUid: 'admin-123',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'Sanjay Kumar (Member)',
        email: 'member@sece.ac.in',
        role: 'member',
        firebaseUid: 'member-123',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'Rahul Dev (Member)',
        email: 'dev@sece.ac.in',
        role: 'member',
        firebaseUid: 'member-456',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'Deepak Raj (Student)',
        email: 'student@sece.ac.in',
        role: 'student',
        firebaseUid: 'student-123',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
      }
    ]);

    const adminUser = users[0];
    const memberUser1 = users[1];
    const memberUser2 = users[2];
    const studentUser = users[3];

    // 2. Seed Member Profiles
    const members = await Member.insertMany([
      {
        user: memberUser1._id,
        rollNumber: '22EC104',
        department: 'Electronics & Communication',
        year: 'III',
        danceStyles: ['Hip-Hop', 'Popping', 'Krump'],
        joinedYear: 2023,
        achievements: ['Choreography Lead - Vibe 2024', 'Best Soloist - NIT Fest'],
        performanceCount: 14,
        profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
        status: 'active'
      },
      {
        user: memberUser2._id,
        rollNumber: '23CS089',
        department: 'Computer Science',
        year: 'II',
        danceStyles: ['Contemporary', 'Bboying'],
        joinedYear: 2024,
        achievements: ['Gold Medalist - State Level Group Dance'],
        performanceCount: 8,
        profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
        status: 'active'
      },
      {
        user: adminUser._id, // Admin is also a team member (President)
        rollNumber: '21ME043',
        department: 'Mechanical Engineering',
        year: 'IV',
        danceStyles: ['Urban Choreography', 'Locking'],
        joinedYear: 2022,
        achievements: ['Team Captain 2025', 'Choreo Director for Freshers Fest'],
        performanceCount: 22,
        profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        status: 'active'
      }
    ]);

    // 3. Seed Leadership Team
    await Leadership.insertMany([
      {
        name: 'Keerthi Raja',
        position: 'President',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        danceStyle: 'Urban Choreography & Locking',
        order: 1
      },
      {
        name: 'Sanjay Kumar',
        position: 'Vice President',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
        danceStyle: 'Hip-Hop & Popping',
        order: 2
      },
      {
        name: 'Sneha Roy',
        position: 'Secretary',
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
        danceStyle: 'Contemporary & Bollywood',
        order: 3
      },
      {
        name: 'Rahul Dev',
        position: 'Head Choreographer',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
        danceStyle: 'Breakdancing & Urban Dance',
        order: 4
      }
    ]);

    // 4. Seed Achievements
    await Achievement.insertMany([
      {
        title: 'Overall Championship - VIBE National Dance Fest',
        description: 'GrooveX won the prestigious overall shield at VIBE 2025 competing against 40+ colleges nationwide.',
        date: new Date('2025-02-15'),
        type: 'Win',
        image: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=600&auto=format&fit=crop&q=80',
        order: 1
      },
      {
        title: 'First Place - Hip Hop Arena State Battle',
        description: 'Our hip-hop mega crew bagged 1st prize in the mega-crew category, scoring a perfect 10 on musicality.',
        date: new Date('2024-11-20'),
        type: 'Award',
        image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
        order: 2
      },
      {
        title: 'Outstanding College Dance Crew of the Year',
        description: 'Received recognition certificate from the State Arts Council for promoting contemporary and street dance culture.',
        date: new Date('2024-09-10'),
        type: 'Recognition',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
        order: 3
      }
    ]);

    // 5. Seed Events
    const events = await Event.insertMany([
      {
        title: 'GrooveX Main Auditions 2026',
        description: 'The official hunt for the next generation of GrooveX is here! We are recruiting dancers of all styles—Hip-hop, Contemporary, Popping, Classical, Urban, and Breakdance. Showcase your solo set and participate in a short group workshop choreography round.',
        poster: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
        date: new Date('2026-07-15T09:00:00Z'),
        venue: 'Auditorium Stage, SECE Campus',
        registrationDeadline: new Date('2026-07-13T23:59:00Z'),
        participantLimit: 150,
        eventType: 'Auditions',
        visibility: 'public',
        requirements: 'Prepare a 1.5-minute solo performance. Bring your track in a pen-drive. Dress in comfortable athletic wear.',
        danceStylesNeeded: ['Hip-Hop', 'Contemporary', 'Urban', 'Classical', 'Street Styles'],
        isPublished: true
      },
      {
        title: 'Street Style & Hip-Hop Workshop',
        description: 'Learn foundations of Locking and Popping from Sanjay Kumar. Open to all students who want to groove.',
        poster: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&auto=format&fit=crop&q=80',
        date: new Date('2026-06-25T14:00:00Z'),
        venue: 'GrooveX Practice Hall',
        registrationDeadline: new Date('2026-06-24T18:00:00Z'),
        participantLimit: 50,
        eventType: 'Workshops',
        visibility: 'public',
        requirements: 'Open for all. No prior experience needed.',
        danceStylesNeeded: ['Hip-Hop', 'Popping', 'Locking'],
        isPublished: true
      },
      {
        title: 'Mega-Crew Rehearsal (Internal)',
        description: 'Rehearsal for the upcoming Inter-College cultural competition. Attendance is mandatory for all active crew members.',
        poster: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=600&auto=format&fit=crop&q=80',
        date: new Date('2026-06-10T16:30:00Z'),
        venue: 'Practice Hall (A-Block)',
        registrationDeadline: new Date('2026-06-09T23:59:00Z'),
        participantLimit: 30,
        eventType: 'Rehearsal',
        visibility: 'internal',
        requirements: 'Wear black GrooveX jersey. Carry water bottles.',
        danceStylesNeeded: ['Urban Choreo'],
        isPublished: true
      },
      {
        title: 'Choreography Review Session',
        description: 'Internal selection and Choreography trial. We will test the sections for the national prelims.',
        poster: '',
        date: new Date('2026-06-18T17:00:00Z'),
        venue: 'Practice Hall (A-Block)',
        registrationDeadline: new Date('2026-06-17T23:59:00Z'),
        participantLimit: 0,
        eventType: 'Selection Round',
        visibility: 'internal',
        requirements: 'Review of the final contemporary set.',
        danceStylesNeeded: ['Contemporary'],
        isPublished: true
      },
      {
        title: 'Freshers Prelims 2025',
        description: 'Showcase and competition for the first-year entrants of 2025.',
        poster: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
        date: new Date('2025-10-12T10:00:00Z'),
        venue: 'OAT (Open Air Theatre)',
        registrationDeadline: new Date('2025-10-10T18:00:00Z'),
        participantLimit: 80,
        eventType: 'Freshers Prelims',
        visibility: 'public',
        requirements: 'First-year students only.',
        isPublished: true
      }
    ]);

    const auditionEvent = events[0];
    const workshopEvent = events[1];
    const internalRehearsal = events[2];

    // 6. Seed Registrations
    await Registration.insertMany([
      // Sanjay registered for rehearsal
      {
        event: internalRehearsal._id,
        user: memberUser1._id,
        name: memberUser1.name,
        rollNumber: '22EC104',
        department: 'ECE',
        year: 'III',
        phoneNumber: '9876543210',
        danceStyle: 'Hip-Hop',
        previousExperience: '2 years in crew',
        status: 'accepted'
      },
      // Student registered for Auditions
      {
        event: auditionEvent._id,
        user: studentUser._id,
        name: studentUser.name,
        rollNumber: '25CS042',
        department: 'CSE',
        year: 'I',
        phoneNumber: '9123456789',
        danceStyle: 'Contemporary',
        previousExperience: 'School dance club captain, trained in classical.',
        status: 'pending'
      },
      // Student registered for Workshop
      {
        event: workshopEvent._id,
        user: studentUser._id,
        name: studentUser.name,
        rollNumber: '25CS042',
        department: 'CSE',
        year: 'I',
        phoneNumber: '9123456789',
        danceStyle: 'Hip-Hop',
        previousExperience: 'Beginner',
        status: 'accepted'
      }
    ]);

    // 7. Seed Gallery Albums
    await Gallery.insertMany([
      {
        albumName: 'VIBE Nationals 2025',
        description: 'Memories from our championship victory in the national crew showdown.',
        date: new Date('2025-02-16'),
        coverImage: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=600&auto=format&fit=crop&q=80',
        images: [
          'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&auto=format&fit=crop&q=80'
        ]
      },
      {
        albumName: 'Freshers Fest 2025',
        description: 'Opening the stage for the newest dancers on campus.',
        date: new Date('2025-10-15'),
        coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
        images: [
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=600&auto=format&fit=crop&q=80'
        ]
      }
    ]);

    // 8. Seed Announcements
    await Announcement.insertMany([
      {
        title: 'Audition Registration Open!',
        content: 'Registration for GrooveX Main Auditions 2026 is officially open. Ensure you register on the portal before July 13. Late registrations will not be allowed under any circumstances.',
        category: 'General',
        visibility: 'public',
        author: adminUser._id,
        createdAt: new Date('2026-06-01T10:00:00Z')
      },
      {
        title: 'Jersey Costume Collection',
        content: 'All crew members please collect your black jersey and performance costumes from the main practice hall tomorrow by 4:00 PM. Keep 200 INR ready for laundry deposit.',
        category: 'Costume Collection',
        visibility: 'internal',
        author: adminUser._id,
        createdAt: new Date('2026-05-30T15:00:00Z')
      },
      {
        title: 'Urgent Selection Meeting',
        content: 'A short meeting is scheduled for tomorrow at 5:00 PM in the Practice Hall to discuss choreography blocks and final selections for the upcoming street style battle.',
        category: 'Meeting',
        visibility: 'internal',
        author: adminUser._id,
        createdAt: new Date('2026-05-28T12:00:00Z')
      }
    ]);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
