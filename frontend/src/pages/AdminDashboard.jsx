import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { 
  BarChart3, Calendar, Users, Megaphone, Image as ImageIcon, 
  UserPlus, Plus, Edit2, Trash2, Check, X, FileText, Upload, Sparkles, Award, Crown
} from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, recruitment, events, members, announcements, gallery
  
  // Data State
  const [analyticsData, setAnalyticsData] = useState(null);
  const [auditions, setAuditions] = useState([]);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [leadership, setLeadership] = useState([]);

  // Selections
  const [selectedEventForRegs, setSelectedEventForRegs] = useState(null);
  const [regsForSelectedEvent, setRegsForSelectedEvent] = useState([]);

  // Form State toggles
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [showAlbumForm, setShowAlbumForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showAchievementForm, setShowAchievementForm] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState(null);
  const [showLeadershipForm, setShowLeadershipForm] = useState(false);
  const [editingLeadership, setEditingLeadership] = useState(null);

  // Forms data
  const [eventForm, setEventForm] = useState({
    title: '', description: '', date: '', venue: '', registrationDeadline: '',
    participantLimit: 0, eventType: 'Auditions', visibility: 'public', requirements: '', danceStylesNeeded: '', poster: ''
  });
  const [announcementForm, setAnnouncementForm] = useState({
    title: '', content: '', category: 'General', visibility: 'public'
  });
  const [albumForm, setAlbumForm] = useState({
    albumName: '', description: '', date: ''
  });
  const [memberForm, setMemberForm] = useState({
    email: '', name: '', rollNumber: '', department: '', year: 'I', danceStyles: '', performanceCount: 0
  });
  const [achievementForm, setAchievementForm] = useState({
    title: '', description: '', date: '', type: 'Win', image: ''
  });
  const [leadershipForm, setLeadershipForm] = useState({
    name: '', position: '', photo: '', danceStyle: '', order: 0
  });

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: '' });

  // Upload state
  const [uploadingFiles, setUploadingFiles] = useState({});
  const [uploadingPoster, setUploadingPoster] = useState(false);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Analytics
      const analRes = await api.get('/analytics');
      if (analRes.data.success) setAnalyticsData(analRes.data.data);

      // 2. Fetch Events
      const evRes = await api.get('/events');
      if (evRes.data.success) {
        setEvents(evRes.data.data);
        // Find auditions specifically
        const auditionEvent = evRes.data.data.find(e => e.eventType === 'Auditions');
        if (auditionEvent) {
          const regsRes = await api.get(`/registrations/event/${auditionEvent._id}`);
          if (regsRes.data.success) {
            setAuditions(regsRes.data.data.filter(r => r.status === 'pending'));
          }
        }
      }

      // 3. Fetch Members
      const memRes = await api.get('/members');
      if (memRes.data.success) setMembers(memRes.data.data);

      // 4. Fetch Announcements
      const annRes = await api.get('/announcements');
      if (annRes.data.success) setAnnouncements(annRes.data.data);

      // 5. Fetch Gallery Albums
      const galRes = await api.get('/gallery');
      if (galRes.data.success) setAlbums(galRes.data.data);

      // 6. Fetch Achievements
      const achRes = await api.get('/achievements');
      if (achRes.data.success) setAchievements(achRes.data.data);

      // 7. Fetch Leadership
      const leadRes = await api.get('/leadership');
      if (leadRes.data.success) setLeadership(leadRes.data.data);

    } catch (err) {
      console.error('Admin dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, [activeTab]);

  // Handle Event CRUD
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...eventForm,
        danceStylesNeeded: eventForm.danceStylesNeeded.split(',').map(s => s.trim()).filter(Boolean)
      };

      let res;
      if (editingEvent) {
        res = await api.put(`/events/${editingEvent._id}`, payload);
      } else {
        res = await api.post('/events', payload);
      }

      if (res.data.success) {
        setMsg({ text: `Event ${editingEvent ? 'updated' : 'created'} successfully!`, type: 'success' });
        setShowEventForm(false);
        setEditingEvent(null);
        setEventForm({
          title: '', description: '', date: '', venue: '', registrationDeadline: '',
          participantLimit: 0, eventType: 'Auditions', visibility: 'public', requirements: '', danceStylesNeeded: '', poster: ''
        });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to save event.', type: 'error' });
    }
  };

  const handleEditEventClick = (event) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().slice(0, 16),
      venue: event.venue,
      registrationDeadline: new Date(event.registrationDeadline).toISOString().slice(0, 16),
      participantLimit: event.participantLimit,
      eventType: event.eventType,
      visibility: event.visibility,
      requirements: event.requirements || '',
      danceStylesNeeded: event.danceStylesNeeded ? event.danceStylesNeeded.join(', ') : '',
      poster: event.poster || ''
    });
    setShowEventForm(true);
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event? This will also remove registrations.')) return;
    try {
      const res = await api.delete(`/events/${id}`);
      if (res.data.success) {
        setMsg({ text: 'Event deleted successfully!', type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Error deleting event.', type: 'error' });
    }
  };

  // Handle Event Participant lists
  const handleViewRegistrations = async (event) => {
    setSelectedEventForRegs(event);
    try {
      const res = await api.get(`/registrations/event/${event._id}`);
      if (res.data.success) {
        setRegsForSelectedEvent(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching registrations:', err);
    }
  };

  const handleUpdateRegStatus = async (regId, status) => {
    try {
      const res = await api.patch(`/registrations/${regId}/status`, { status });
      if (res.data.success) {
        setMsg({ text: `Registration marked as ${status}.`, type: 'success' });
        // Refresh registers
        if (selectedEventForRegs) {
          handleViewRegistrations(selectedEventForRegs);
        }
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Error updating participant status.', type: 'error' });
    }
  };

  // Handle Recruitment (Audition approves/rejects)
  const handleAuditionDecision = async (regId, status) => {
    try {
      const res = await api.patch(`/registrations/${regId}/status`, { status });
      if (res.data.success) {
        setMsg({ 
          text: `Auditionee has been ${status === 'accepted' ? 'accepted into GrooveX and elevated to Member role!' : 'rejected.'}`, 
          type: 'success' 
        });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to process recruitment decision.', type: 'error' });
    }
  };

  // Handle Member creation
  const handleCreateMember = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...memberForm,
        danceStyles: memberForm.danceStyles.split(',').map(s => s.trim()).filter(Boolean)
      };
      const res = await api.post('/members', payload);
      if (res.data.success) {
        setMsg({ text: 'Member added manually and role synced!', type: 'success' });
        setShowMemberForm(false);
        setMemberForm({
          email: '', name: '', rollNumber: '', department: '', year: 'I', danceStyles: '', performanceCount: 0
        });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to create member profile.', type: 'error' });
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Delete member profile? Associated user account will be downgraded back to student.')) return;
    try {
      const res = await api.delete(`/members/${id}`);
      if (res.data.success) {
        setMsg({ text: 'Member profile deleted successfully.', type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to delete member.', type: 'error' });
    }
  };

  // Handle Notice Board
  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/announcements', announcementForm);
      if (res.data.success) {
        setMsg({ text: 'Announcement broadcasted!', type: 'success' });
        setShowAnnouncementForm(false);
        setAnnouncementForm({ title: '', content: '', category: 'General', visibility: 'public' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Error posting notice.', type: 'error' });
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Delete notice?')) return;
    try {
      const res = await api.delete(`/announcements/${id}`);
      if (res.data.success) {
        setMsg({ text: 'Notice removed.', type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Error deleting announcement.', type: 'error' });
    }
  };

  // Handle Gallery Creation & Uploads
  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/gallery', albumForm);
      if (res.data.success) {
        setMsg({ text: 'Album created successfully! You can now select images to upload.', type: 'success' });
        setShowAlbumForm(false);
        setAlbumForm({ albumName: '', description: '', date: '' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to create album.', type: 'error' });
    }
  };

  const handleFileUpload = async (albumId, files) => {
    if (!files || files.length === 0) return;
    setUploadingFiles(prev => ({ ...prev, [albumId]: true }));
    setMsg({ text: 'Uploading files... Please wait.', type: 'success' });

    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }

      // Special multipart header config
      const res = await api.post(`/gallery/${albumId}/images`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        setMsg({ text: `Successfully uploaded ${files.length} images to album.`, type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'File upload failed. Ensure images are correct format.', type: 'error' });
    } finally {
      setUploadingFiles(prev => ({ ...prev, [albumId]: false }));
    }
  };

  const handleDeleteAlbum = async (albumId) => {
    if (!window.confirm('Delete this album permanently?')) return;
    try {
      const res = await api.delete(`/gallery/${albumId}`);
      if (res.data.success) {
        setMsg({ text: 'Album deleted.', type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to delete album.', type: 'error' });
    }
  };

  // Achievements handlers
  const handleSaveAchievement = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editingAchievement) {
        res = await api.put(`/achievements/${editingAchievement._id}`, achievementForm);
      } else {
        res = await api.post('/achievements', achievementForm);
      }
      if (res.data.success) {
        setMsg({ text: `Achievement ${editingAchievement ? 'updated' : 'added'} successfully!`, type: 'success' });
        setShowAchievementForm(false);
        setEditingAchievement(null);
        setAchievementForm({ title: '', description: '', date: '', type: 'Win', image: '' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to save achievement.', type: 'error' });
    }
  };

  const handleEditAchievementClick = (item) => {
    setEditingAchievement(item);
    setAchievementForm({
      title: item.title,
      description: item.description,
      date: new Date(item.date).toISOString().slice(0, 10),
      type: item.type,
      image: item.image || ''
    });
    setShowAchievementForm(true);
  };

  const handleDeleteAchievement = async (id) => {
    if (!window.confirm('Delete this achievement?')) return;
    try {
      const res = await api.delete(`/achievements/${id}`);
      if (res.data.success) {
        setMsg({ text: 'Achievement deleted.', type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to delete achievement.', type: 'error' });
    }
  };

  // Leadership Handlers
  const handleSaveLeadership = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editingLeadership) {
        res = await api.put(`/leadership/${editingLeadership._id}`, leadershipForm);
      } else {
        res = await api.post('/leadership', leadershipForm);
      }
      if (res.data.success) {
        setMsg({ text: `Leadership profile ${editingLeadership ? 'updated' : 'added'} successfully!`, type: 'success' });
        setShowLeadershipForm(false);
        setEditingLeadership(null);
        setLeadershipForm({ name: '', position: '', photo: '', danceStyle: '', order: 0 });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to save leadership profile.', type: 'error' });
    }
  };

  const handleEditLeadershipClick = (item) => {
    setEditingLeadership(item);
    setLeadershipForm({
      name: item.name,
      position: item.position,
      photo: item.photo || '',
      danceStyle: item.danceStyle || '',
      order: item.order || 0
    });
    setShowLeadershipForm(true);
  };

  const handleDeleteLeadership = async (id) => {
    if (!window.confirm('Delete this leadership profile?')) return;
    try {
      const res = await api.delete(`/leadership/${id}`);
      if (res.data.success) {
        setMsg({ text: 'Leadership profile deleted.', type: 'success' });
        loadAllAdminData();
      }
    } catch (err) {
      setMsg({ text: 'Failed to delete leadership profile.', type: 'error' });
    }
  };

  const COLORS = ['#FF4D00', '#9D00FF', '#00F7FF', '#FF007A', '#00FF66'];

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-6 max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row gap-8">
      
      {/* SIDE CONTROL BAR */}
      <div className="w-full lg:w-64 shrink-0 bg-bg-card border border-white/5 rounded-xl p-6 h-fit space-y-6">
        <div>
          <h2 className="font-bebas text-3xl text-white tracking-widest">ADMIN PANEL</h2>
          <p className="text-xxs text-gray-500 uppercase tracking-widest mt-1">GrooveX Control Center</p>
        </div>

        <hr className="border-white/5" />

        <div className="flex flex-col gap-2 font-bebas text-lg tracking-wider uppercase">
          {[
            { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
            { id: 'recruitment', label: 'Recruitments', icon: <UserPlus size={18} />, count: auditions.length },
            { id: 'events', label: 'Events Board', icon: <Calendar size={18} /> },
            { id: 'members', label: 'Crew Roster', icon: <Users size={18} /> },
            { id: 'announcements', label: 'Notice Board', icon: <Megaphone size={18} /> },
            { id: 'gallery', label: 'Media Gallery', icon: <ImageIcon size={18} /> },
            { id: 'achievements', label: 'Achievements', icon: <Award size={18} /> },
            { id: 'leadership', label: 'Leadership', icon: <Crown size={18} /> }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => {
                setActiveTab(btn.id);
                setSelectedEventForRegs(null);
                setMsg({ text: '', type: '' });
              }}
              className={`flex items-center justify-between px-4 py-2.5 rounded transition-all cursor-pointer ${
                activeTab === btn.id
                  ? 'bg-neon-orange text-white neon-glow-orange shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                {btn.icon}
                <span>{btn.label}</span>
              </div>
              {btn.count > 0 && (
                <span className="bg-red-500 text-white font-poppins text-xxs px-2 py-0.5 rounded-full">
                  {btn.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN DATA SHEET */}
      <div className="flex-grow space-y-6">
        
        {/* FLASH TOAST MESSAGE */}
        {msg.text && (
          <div className={`p-4 rounded-lg border text-xs font-light flex items-center justify-between ${
            msg.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            <span>{msg.text}</span>
            <button onClick={() => setMsg({ text: '', type: '' })} className="hover:text-white font-bold px-2">X</button>
          </div>
        )}

        {/* 1. ANALYTICS TAB */}
        {activeTab === 'analytics' && analyticsData && (
          <div className="space-y-8 animate-fade-in">
            {/* STAT CARDS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Active Crew', val: analyticsData.summary.activeMembers, color: 'text-neon-cyan' },
                { label: 'Total Auditions', val: analyticsData.summary.totalRegistrations, color: 'text-neon-orange' },
                { label: 'Upcoming Shows', val: analyticsData.summary.upcomingEvents, color: 'text-neon-purple' },
                { label: 'Participation Rate', val: `${analyticsData.summary.participationRate}%`, color: 'text-green-400' }
              ].map((stat, idx) => (
                <div key={idx} className="bg-bg-card border border-white/5 rounded-xl p-5 relative overflow-hidden">
                  <span className="text-xxs tracking-wider text-gray-500 uppercase block">{stat.label}</span>
                  <span className={`font-bebas text-4xl mt-2 block ${stat.color}`}>{stat.val}</span>
                </div>
              ))}
            </div>

            {/* CHARTS CONTAINER */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Event Attendance registrations vs accepted */}
              <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white tracking-wide uppercase">Event Participation attendance</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.charts.eventAttendance}>
                      <XAxis dataKey="title" stroke="#666" fontSize={10} tickFormatter={(v) => v.slice(0, 8) + '...'} />
                      <YAxis stroke="#666" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#101010', borderColor: '#222' }} />
                      <Bar dataKey="registrationsCount" fill="#9D00FF" name="Registered" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="acceptedCount" fill="#FF4D00" name="Accepted" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Registrations Trend */}
              <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white tracking-wide uppercase">Monthly Audition Registrations</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData.charts.monthlyParticipation}>
                      <XAxis dataKey="name" stroke="#666" fontSize={10} />
                      <YAxis stroke="#666" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#101010', borderColor: '#222' }} />
                      <Area type="monotone" dataKey="registrations" stroke="#00F7FF" fill="rgba(0, 247, 255, 0.05)" name="Registrations" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Registration Trends Pie */}
              <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white tracking-wide uppercase">Registration breakdown by Category</h3>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analyticsData.charts.registrationTrends}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="eventType"
                      >
                        {analyticsData.charts.registrationTrends.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#101010', borderColor: '#222' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="w-1/3 text-xxs text-gray-400 space-y-1">
                    {analyticsData.charts.registrationTrends.map((entry, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                        <span className="truncate">{entry.eventType} ({entry.count})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Crew Member Growth */}
              <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white tracking-wide uppercase">Member Growth Timeline</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsData.charts.memberGrowth}>
                      <XAxis dataKey="year" stroke="#666" fontSize={10} />
                      <YAxis stroke="#666" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#101010', borderColor: '#222' }} />
                      <Line type="monotone" dataKey="count" stroke="#FF4D00" strokeWidth={2} name="Members Joined" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. RECRUITMENT AUDITIONS BOARD */}
        {activeTab === 'recruitment' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Pending Audition Applications</h2>
            <div className="bg-bg-card border border-white/5 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs text-gray-300">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-white font-bebas text-sm tracking-wider uppercase">
                    <th className="p-4">Applicant</th>
                    <th className="p-4">Dept / Year / Roll</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Dance Style</th>
                    <th className="p-4">Experience</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {auditions.length > 0 ? (
                    auditions.map((aud) => (
                      <tr key={aud._id} className="border-b border-white/5 hover:bg-white/[0.01]">
                        <td className="p-4">
                          <div className="font-semibold text-white">{aud.name}</div>
                          <div className="text-gray-400 text-xxs truncate max-w-[120px]">{aud.user?.email}</div>
                        </td>
                        <td className="p-4">
                          <div>{aud.department}</div>
                          <div className="text-gray-400 text-xxs">Year {aud.year} • {aud.rollNumber}</div>
                        </td>
                        <td className="p-4">{aud.phoneNumber}</td>
                        <td className="p-4"><span className="text-neon-cyan">{aud.danceStyle}</span></td>
                        <td className="p-4"><p className="line-clamp-2 max-w-[160px]">{aud.previousExperience || 'N/A'}</p></td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleAuditionDecision(aud._id, 'accepted')}
                            className="bg-green-500/10 border border-green-500/20 hover:bg-green-500 hover:text-black text-green-400 px-3 py-1.5 rounded transition-all cursor-pointer font-bebas tracking-wide text-xs"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleAuditionDecision(aud._id, 'rejected')}
                            className="bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-black text-red-400 px-3 py-1.5 rounded transition-all cursor-pointer font-bebas tracking-wide text-xs"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center p-8 text-gray-500 font-light">
                        No pending audition registrations. Ensure auditions event is active and students register!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. EVENT MANAGER */}
        {activeTab === 'events' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Dance Events Manager</h2>
              <button
                onClick={() => {
                  setEditingEvent(null);
                  setEventForm({
                    title: '', description: '', date: '', venue: '', registrationDeadline: '',
                    participantLimit: 0, eventType: 'Auditions', visibility: 'public', requirements: '', danceStylesNeeded: '', poster: ''
                  });
                  setShowEventForm(!showEventForm);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-neon-orange hover:bg-transparent hover:text-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
              >
                <Plus size={16} />
                Create Event
              </button>
            </div>

            {/* CREATE/EDIT EVENT FORM */}
            {showEventForm && (
              <form onSubmit={handleCreateEvent} className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white uppercase">{editingEvent ? 'Edit Event' : 'Create Event'}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Event Title</label>
                    <input 
                      type="text" required value={eventForm.title}
                      onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none focus:border-neon-orange"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Event Type</label>
                    <select 
                      value={eventForm.eventType}
                      onChange={(e) => setEventForm(prev => ({ ...prev, eventType: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none focus:border-neon-orange"
                    >
                      <option value="Auditions">Auditions</option>
                      <option value="Workshops">Workshops</option>
                      <option value="Freshers Prelims">Freshers Prelims</option>
                      <option value="Competitions">Competitions</option>
                      <option value="Practice">Practice</option>
                      <option value="Rehearsal">Rehearsal</option>
                      <option value="Selection Round">Selection Round</option>
                      <option value="Celebration">Celebration</option>
                      <option value="Flashmob">Flashmob</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Date & Time</label>
                    <input 
                      type="datetime-local" required value={eventForm.date}
                      onChange={(e) => setEventForm(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Venue</label>
                    <input 
                      type="text" required value={eventForm.venue}
                      onChange={(e) => setEventForm(prev => ({ ...prev, venue: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Reg Deadline</label>
                    <input 
                      type="datetime-local" required value={eventForm.registrationDeadline}
                      onChange={(e) => setEventForm(prev => ({ ...prev, registrationDeadline: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Visibility</label>
                    <select 
                      value={eventForm.visibility}
                      onChange={(e) => setEventForm(prev => ({ ...prev, visibility: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    >
                      <option value="public">Public</option>
                      <option value="internal">Internal</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Participant Limit (0 for none)</label>
                    <input 
                      type="number" value={eventForm.participantLimit}
                      onChange={(e) => setEventForm(prev => ({ ...prev, participantLimit: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Dance Styles Needed (comma separated)</label>
                    <input 
                      type="text" value={eventForm.danceStylesNeeded}
                      onChange={(e) => setEventForm(prev => ({ ...prev, danceStylesNeeded: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                      placeholder="e.g. Hip-Hop, Locking"
                    />
                  </div>
                </div>

                {/* COVER IMAGE UPLOADER */}
                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Event Cover Image (Poster)</label>
                  <div className="flex items-center gap-4">
                    <label className={`flex items-center justify-center gap-1.5 px-4 py-2 border border-dashed border-white/15 rounded bg-white/[0.01] hover:bg-white/[0.04] text-xxs text-gray-300 cursor-pointer transition-all ${uploadingPoster ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      <Upload size={12} className={uploadingPoster ? 'animate-bounce' : ''} />
                      {uploadingPoster ? 'Uploading...' : 'Upload Cover Image'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingPoster}
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          
                          setUploadingPoster(true);
                          setMsg({ text: 'Uploading cover image...', type: 'success' });
                          const formData = new FormData();
                          formData.append('poster', file);
                          
                          try {
                            const res = await api.post('/events/upload-poster', formData, {
                              headers: { 'Content-Type': 'multipart/form-data' }
                            });
                            if (res.data.success) {
                              setEventForm(prev => ({ ...prev, poster: res.data.url }));
                              setMsg({ text: 'Cover image uploaded successfully!', type: 'success' });
                            }
                          } catch (err) {
                            setMsg({ text: err.response?.data?.message || 'Cover image upload failed.', type: 'error' });
                          } finally {
                            setUploadingPoster(false);
                          }
                        }}
                      />
                    </label>
                    {eventForm.poster && (
                      <div className="flex items-center gap-2">
                        <img src={eventForm.poster} alt="Preview" className="w-10 h-10 object-cover rounded border border-white/10" />
                        <span className="text-xxs text-gray-400 truncate max-w-[150px]">{eventForm.poster.split('/').pop()}</span>
                        <button 
                          type="button" 
                          disabled={uploadingPoster}
                          onClick={() => setEventForm(prev => ({ ...prev, poster: '' }))}
                          className="text-red-400 hover:text-red-500 text-xxs uppercase font-semibold disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Description</label>
                  <textarea 
                    rows="3" required value={eventForm.description}
                    onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Requirements / Audition Criteria (optional)</label>
                  <textarea 
                    rows="2" value={eventForm.requirements}
                    onChange={(e) => setEventForm(prev => ({ ...prev, requirements: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    type="submit"
                    disabled={uploadingPoster}
                    className={`px-6 py-2 bg-neon-orange hover:bg-transparent hover:text-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all ${uploadingPoster ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {uploadingPoster ? 'Uploading...' : 'Save Event'}
                  </button>
                  <button 
                    type="button" 
                    disabled={uploadingPoster}
                    onClick={() => {
                      setShowEventForm(false);
                      setEditingEvent(null);
                      setEventForm({
                        title: '', description: '', date: '', venue: '', registrationDeadline: '',
                        participantLimit: 0, eventType: 'Auditions', visibility: 'public', requirements: '', danceStylesNeeded: '', poster: ''
                      });
                    }}
                    className="px-6 py-2 bg-transparent border border-white/10 hover:border-red-500 text-gray-400 hover:text-red-500 font-bebas text-lg uppercase tracking-wider rounded transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* LIST OF EVENTS */}
            <div className="grid grid-cols-1 gap-4">
              {events.map(ev => (
                <div key={ev._id} className="bg-bg-card border border-white/5 rounded-xl p-5 space-y-4 hover:border-white/10 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase flex items-center gap-2">
                        {ev.title}
                        <span className="text-xxs bg-neon-cyan/20 text-neon-cyan font-bold px-2 py-0.5 rounded capitalize">
                          {ev.eventType}
                        </span>
                        <span className="text-xxs bg-neon-purple/20 text-neon-purple font-bold px-2 py-0.5 rounded capitalize">
                          {ev.visibility}
                        </span>
                      </h3>
                      <p className="text-xxs text-gray-500 font-light mt-1">
                        Date: {new Date(ev.date).toLocaleDateString()} • Venue: {ev.venue}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewRegistrations(ev)}
                        className="p-2 text-gray-400 hover:text-neon-cyan bg-white/5 border border-white/5 rounded transition-colors"
                        title="View Participants"
                      >
                        <FileText size={14} />
                      </button>
                      <button
                        onClick={() => handleEditEventClick(ev)}
                        className="p-2 text-gray-400 hover:text-neon-orange bg-white/5 border border-white/5 rounded transition-colors"
                        title="Edit Event"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="p-2 text-red-400 hover:text-red-500 bg-red-500/5 border border-red-500/10 rounded transition-colors"
                        title="Delete Event"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* ACTIVE PARTICIPANTS VIEWER INLINE */}
                  {selectedEventForRegs && selectedEventForRegs._id === ev._id && (
                    <div className="mt-4 border-t border-white/5 pt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bebas text-lg text-neon-cyan tracking-wider">
                          Registrations Roster ({regsForSelectedEvent.length})
                        </h4>
                        <button onClick={() => setSelectedEventForRegs(null)} className="text-xxs text-gray-400 hover:underline uppercase">Close</button>
                      </div>
                      
                      <div className="border border-white/5 rounded overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xxs text-gray-300">
                          <thead>
                            <tr className="border-b border-white/5 bg-white/[0.01] text-white">
                              <th className="p-3">Name</th>
                              <th className="p-3">Dept/Year</th>
                              <th className="p-3">Dance Style</th>
                              <th className="p-3">Phone</th>
                              <th className="p-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {regsForSelectedEvent.length > 0 ? (
                              regsForSelectedEvent.map(r => (
                                <tr key={r._id} className="border-b border-white/5 hover:bg-white/[0.01]">
                                  <td className="p-3 font-semibold text-white">{r.name}</td>
                                  <td className="p-3">{r.department} • Year {r.year}</td>
                                  <td className="p-3 text-neon-cyan">{r.danceStyle}</td>
                                  <td className="p-3">{r.phoneNumber}</td>
                                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                    <span className="mr-3 font-semibold capitalize">{r.status}</span>
                                    {r.status === 'pending' && (
                                      <>
                                        <button 
                                          onClick={() => handleUpdateRegStatus(r._id, 'accepted')}
                                          className="p-1 bg-green-500/20 text-green-400 rounded hover:bg-green-500 hover:text-black cursor-pointer"
                                        >
                                          <Check size={12} />
                                        </button>
                                        <button 
                                          onClick={() => handleUpdateRegStatus(r._id, 'rejected')}
                                          className="p-1 bg-red-500/20 text-red-400 rounded hover:bg-red-500 hover:text-black cursor-pointer"
                                        >
                                          <X size={12} />
                                        </button>
                                      </>
                                    )}
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="5" className="p-4 text-center text-gray-500">No participants registered yet.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. CREW ROSTER MEMBER MANAGER */}
        {activeTab === 'members' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Crew Member profiles</h2>
              <button
                onClick={() => setShowMemberForm(!showMemberForm)}
                className="flex items-center gap-1.5 px-4 py-2 bg-neon-purple hover:bg-transparent hover:text-neon-purple border border-neon-purple text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
              >
                <Plus size={16} />
                Add Member Profile
              </button>
            </div>

            {/* ADD MEMBER PROFILE FORM */}
            {showMemberForm && (
              <form onSubmit={handleCreateMember} className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white uppercase">Add Member Profile</h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">College Email (@sece.ac.in)</label>
                    <input 
                      type="email" required value={memberForm.email}
                      onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Full Name</label>
                    <input 
                      type="text" required value={memberForm.name}
                      onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Roll Number</label>
                    <input 
                      type="text" required value={memberForm.rollNumber}
                      onChange={(e) => setMemberForm({ ...memberForm, rollNumber: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Department</label>
                    <select 
                      value={memberForm.department}
                      onChange={(e) => setMemberForm(prev => ({ ...prev, department: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    >
                      <option value="">Select Dept</option>
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="AIDS">AIDS</option>
                      <option value="AIML">AIML</option>
                      <option value="MECH">MECH</option>
                      <option value="CCE">CCE</option>
                      <option value="CSBS">CSBS</option>
                      <option value="IT">IT</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Year</label>
                    <select 
                      value={memberForm.year}
                      onChange={(e) => setMemberForm({ ...memberForm, year: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    >
                      <option value="I">I</option>
                      <option value="II">II</option>
                      <option value="III">III</option>
                      <option value="IV">IV</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Dance Styles (optional, comma separated)</label>
                    <input 
                      type="text" value={memberForm.danceStyles}
                      onChange={(e) => setMemberForm({ ...memberForm, danceStyles: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                      placeholder="e.g. Hip-Hop, Locking"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Performance Count (stages)</label>
                    <input 
                      type="number" value={memberForm.performanceCount}
                      onChange={(e) => setMemberForm({ ...memberForm, performanceCount: parseInt(e.target.value) })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-neon-purple border border-neon-purple text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
                  >
                    Add Member
                  </button>
                  <button 
                    type="button" onClick={() => setShowMemberForm(false)}
                    className="px-6 py-2 bg-transparent border border-white/10 text-gray-400 font-bebas text-lg uppercase tracking-wider rounded transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* MEMBER ROSTER LISTING */}
            <div className="bg-bg-card border border-white/5 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs text-gray-300">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-white font-bebas text-sm tracking-wider uppercase">
                    <th className="p-4">Member Name</th>
                    <th className="p-4">Roll & Dept</th>
                    <th className="p-4">Dance Styles</th>
                    <th className="p-4">Stages</th>
                    <th className="p-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map(m => (
                    <tr key={m._id} className="border-b border-white/5 hover:bg-white/[0.01]">
                      <td className="p-4 font-semibold text-white">
                        <div className="flex items-center gap-3">
                          <img 
                            src={m.profileImage || m.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                            alt="" className="w-7 h-7 rounded-full object-cover" 
                          />
                          <span>{m.user?.name}</span>
                        </div>
                      </td>
                      <td className="p-4">{m.rollNumber} • {m.department} ({m.year} yr)</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {m.danceStyles.map((s, idx) => (
                            <span key={idx} className="text-xxs bg-white/5 px-2 py-0.5 rounded text-neon-cyan">{s}</span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 font-semibold text-white">{m.performanceCount}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteMember(m._id)}
                          className="p-2 text-red-400 hover:text-red-500 bg-red-500/5 hover:bg-red-500/10 rounded transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. ANNOUNCEMENTS BROADCASTER */}
        {activeTab === 'announcements' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Notice Board Bulletins</h2>
              <button
                onClick={() => setShowAnnouncementForm(!showAnnouncementForm)}
                className="flex items-center gap-1.5 px-4 py-2 bg-neon-orange hover:bg-transparent hover:text-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
              >
                <Plus size={16} />
                Create Announcement
              </button>
            </div>

            {/* ANNOUNCEMENT FORM */}
            {showAnnouncementForm && (
              <form onSubmit={handleCreateAnnouncement} className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white uppercase">Create Announcement</h3>
                
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-gray-400">Notice Title</label>
                    <input 
                      type="text" required value={announcementForm.title}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Category</label>
                    <select 
                      value={announcementForm.category}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, category: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    >
                      <option value="General">General</option>
                      <option value="Practice Session">Practice Session</option>
                      <option value="Costume Collection">Costume Collection</option>
                      <option value="Meeting">Meeting</option>
                      <option value="Choreography Discussion">Choreography Discussion</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Visibility</label>
                    <select 
                      value={announcementForm.visibility}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, visibility: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    >
                      <option value="public">Public (all students)</option>
                      <option value="internal">Internal (members only)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Bulletin Content</label>
                  <textarea 
                    rows="4" required value={announcementForm.content}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                    className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
                  >
                    Broadcast
                  </button>
                  <button 
                    type="button" onClick={() => setShowAnnouncementForm(false)}
                    className="px-6 py-2 bg-transparent border border-white/10 text-gray-400 font-bebas text-lg uppercase tracking-wider rounded transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* ANNOUNCEMENTS GRID */}
            <div className="space-y-4">
              {announcements.map(ann => (
                <div key={ann._id} className="bg-bg-card border border-white/5 rounded-xl p-5 flex justify-between gap-6 relative">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xxs text-neon-cyan font-bold tracking-wider uppercase">{ann.category}</span>
                      <span className="text-[10px] bg-white/5 border border-white/5 text-gray-400 px-2 py-0.5 rounded">
                        {ann.visibility}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white uppercase mt-1">{ann.title}</h3>
                    <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">{ann.content}</p>
                  </div>

                  <div className="shrink-0 flex items-center">
                    <button
                      onClick={() => handleDeleteAnnouncement(ann._id)}
                      className="p-2 text-red-400 hover:text-red-500 bg-red-500/5 hover:bg-red-500/10 rounded transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. GALLERY ALBUMS */}
        {activeTab === 'gallery' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Gallery albums Manager</h2>
              <button
                onClick={() => setShowAlbumForm(!showAlbumForm)}
                className="flex items-center gap-1.5 px-4 py-2 bg-neon-purple hover:bg-transparent hover:text-neon-purple border border-neon-purple text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
              >
                <Plus size={16} />
                Create Album
              </button>
            </div>

            {/* CREATE ALBUM FORM */}
            {showAlbumForm && (
              <form onSubmit={handleCreateAlbum} className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white uppercase">Create Album</h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Album Name</label>
                    <input 
                      type="text" required value={albumForm.albumName}
                      onChange={(e) => setAlbumForm({ ...albumForm, albumName: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Album Date</label>
                    <input 
                      type="date" required value={albumForm.date}
                      onChange={(e) => setAlbumForm({ ...albumForm, date: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Description</label>
                  <textarea 
                    rows="2" required value={albumForm.description}
                    onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
                    className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-neon-purple border border-neon-purple text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
                  >
                    Create Album
                  </button>
                  <button 
                    type="button" onClick={() => setShowAlbumForm(false)}
                    className="px-6 py-2 bg-transparent border border-white/10 text-gray-400 font-bebas text-lg uppercase tracking-wider rounded transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* ALBUMS CARDS WITH UPLOADS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {albums.map(album => (
                <div key={album._id} className="bg-bg-card border border-white/5 rounded-xl p-5 space-y-4 hover:border-white/10 transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-white uppercase text-base">{album.albumName}</h3>
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {new Date(album.date).toLocaleDateString()} • {album.images.length} photos
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteAlbum(album._id)}
                        className="p-1.5 text-red-400 hover:text-red-500 bg-red-500/5 hover:bg-red-500/10 rounded transition-colors"
                        title="Delete Album"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-xxs text-gray-400 line-clamp-2 leading-relaxed">{album.description}</p>
                  </div>

                  {/* MULTIPART FILE UPLOADER */}
                  <div className="pt-4 border-t border-white/5 space-y-3">
                    <h4 className="text-xxs font-bold text-white uppercase tracking-wider">Upload images (up to 20 files)</h4>
                    
                    <div className="flex items-center gap-3">
                      <label className="flex items-center justify-center gap-1.5 px-4 py-2 border border-dashed border-white/15 rounded bg-white/[0.01] hover:bg-white/[0.04] text-xxs text-gray-300 cursor-pointer transition-all">
                        <Upload size={12} />
                        Select Files
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileUpload(album._id, e.target.files)}
                        />
                      </label>
                      
                      {uploadingFiles[album._id] && (
                        <div className="w-4 h-4 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. ACHIEVEMENTS TAB */}
        {activeTab === 'achievements' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Trophy & Achievements Board</h2>
              <button
                onClick={() => {
                  setEditingAchievement(null);
                  setAchievementForm({ title: '', description: '', date: '', type: 'Win', image: '' });
                  setShowAchievementForm(!showAchievementForm);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-neon-orange hover:bg-transparent hover:text-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
              >
                <Plus size={16} />
                Add Achievement
              </button>
            </div>

            {/* CREATE/EDIT FORM */}
            {showAchievementForm && (
              <form onSubmit={handleSaveAchievement} className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white uppercase">{editingAchievement ? 'Edit Achievement' : 'Add Achievement'}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Achievement Title *</label>
                    <input 
                      type="text" required value={achievementForm.title}
                      onChange={(e) => setAchievementForm({ ...achievementForm, title: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none focus:border-neon-orange"
                      placeholder="e.g. National Championship"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Accolade Type</label>
                    <select 
                      value={achievementForm.type}
                      onChange={(e) => setAchievementForm({ ...achievementForm, type: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none focus:border-neon-orange"
                    >
                      <option value="Win">Win (1st/2nd/3rd prize)</option>
                      <option value="Award">Award (Specific recognition)</option>
                      <option value="Recognition">Recognition (Highlight note)</option>
                      <option value="Certificate">Certificate</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Date Achieved *</label>
                    <input 
                      type="date" required value={achievementForm.date}
                      onChange={(e) => setAchievementForm({ ...achievementForm, date: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-gray-300 focus:outline-none"
                    />
                  </div>

                  {/* COVER IMAGE UPLOADER */}
                  <div className="space-y-1.5 text-xs">
                    <label className="text-gray-400">Achievement Badge / Photo</label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center justify-center gap-1.5 px-4 py-2 border border-dashed border-white/15 rounded bg-white/[0.01] hover:bg-white/[0.04] text-xxs text-gray-300 cursor-pointer transition-all">
                        <Upload size={12} />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            
                            setMsg({ text: 'Uploading photo...', type: 'success' });
                            const formData = new FormData();
                            formData.append('poster', file);
                            
                            try {
                              const res = await api.post('/events/upload-poster', formData, {
                                headers: { 'Content-Type': 'multipart/form-data' }
                              });
                              if (res.data.success) {
                                setAchievementForm(prev => ({ ...prev, image: res.data.url }));
                                setMsg({ text: 'Achievement photo uploaded successfully!', type: 'success' });
                              }
                            } catch (err) {
                              setMsg({ text: err.response?.data?.message || 'Photo upload failed.', type: 'error' });
                            }
                          }}
                        />
                      </label>
                      {achievementForm.image && (
                        <div className="flex items-center gap-2">
                          <img src={achievementForm.image} alt="Preview" className="w-10 h-10 object-cover rounded border border-white/10" />
                          <button 
                            type="button" 
                            onClick={() => setAchievementForm(prev => ({ ...prev, image: '' }))}
                            className="text-red-400 hover:text-red-500 text-xxs uppercase font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Description / Details *</label>
                  <textarea 
                    rows="3" required value={achievementForm.description}
                    onChange={(e) => setAchievementForm({ ...achievementForm, description: e.target.value })}
                    className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none resize-none"
                    placeholder="Provide details about the competition or recognition..."
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
                  >
                    Save Achievement
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowAchievementForm(false);
                      setEditingAchievement(null);
                    }}
                    className="px-6 py-2 bg-transparent border border-white/10 text-gray-400 font-bebas text-lg uppercase tracking-wider rounded transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* LIST OF ACHIEVEMENTS */}
            <div className="bg-bg-card border border-white/5 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs text-gray-300">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-white font-bebas text-sm tracking-wider uppercase">
                    <th className="p-4">Title</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Description</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {achievements.length > 0 ? (
                    achievements.map((ach) => (
                      <tr key={ach._id} className="border-b border-white/5 hover:bg-white/[0.01]">
                        <td className="p-4 font-semibold text-white">
                          <div className="flex items-center gap-3">
                            {ach.image && (
                              <img src={ach.image} alt="" className="w-7 h-7 rounded object-cover" />
                            )}
                            <span>{ach.title}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-xxs bg-neon-purple/20 text-neon-purple font-semibold px-2 py-0.5 rounded uppercase">
                            {ach.type}
                          </span>
                        </td>
                        <td className="p-4">{new Date(ach.date).toLocaleDateString()}</td>
                        <td className="p-4"><p className="line-clamp-2 max-w-[240px]">{ach.description}</p></td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleEditAchievementClick(ach)}
                            className="p-2 text-gray-400 hover:text-neon-orange bg-white/5 border border-white/5 rounded transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteAchievement(ach._id)}
                            className="p-2 text-red-400 hover:text-red-500 bg-red-500/5 hover:bg-red-500/10 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500">No achievements recorded yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8. LEADERSHIP TAB */}
        {activeTab === 'leadership' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Leadership Team Manager</h2>
              <button
                onClick={() => {
                  setEditingLeadership(null);
                  setLeadershipForm({ name: '', position: '', photo: '', danceStyle: '', order: 0 });
                  setShowLeadershipForm(!showLeadershipForm);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-neon-orange hover:bg-transparent hover:text-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
              >
                <Plus size={16} />
                Add Director / Lead
              </button>
            </div>

            {/* CREATE/EDIT FORM */}
            {showLeadershipForm && (
              <form onSubmit={handleSaveLeadership} className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
                <h3 className="font-bebas text-xl text-white uppercase">{editingLeadership ? 'Edit Leadership Profile' : 'Add Leadership Profile'}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Full Name *</label>
                    <input 
                      type="text" required value={leadershipForm.name}
                      onChange={(e) => setLeadershipForm({ ...leadershipForm, name: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none focus:border-neon-orange"
                      placeholder="e.g. Keerthi Raja"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Position / Title *</label>
                    <input 
                      type="text" required value={leadershipForm.position}
                      onChange={(e) => setLeadershipForm({ ...leadershipForm, position: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none focus:border-neon-orange"
                      placeholder="e.g. President, Vice President, Choreography Lead"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Dance Style / Specialty (optional)</label>
                    <input 
                      type="text" value={leadershipForm.danceStyle}
                      onChange={(e) => setLeadershipForm({ ...leadershipForm, danceStyle: e.target.value })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none focus:border-neon-orange"
                      placeholder="e.g. Urban Choreography & Locking"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-400">Display Order (lower numbers show first)</label>
                    <input 
                      type="number" value={leadershipForm.order}
                      onChange={(e) => setLeadershipForm({ ...leadershipForm, order: parseInt(e.target.value) || 0 })}
                      className="w-full bg-[#050505] border border-white/10 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* PHOTO UPLOADER */}
                <div className="space-y-1.5 text-xs">
                  <label className="text-gray-400">Director Photo</label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center justify-center gap-1.5 px-4 py-2 border border-dashed border-white/15 rounded bg-white/[0.01] hover:bg-white/[0.04] text-xxs text-gray-300 cursor-pointer transition-all">
                      <Upload size={12} />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          
                          setMsg({ text: 'Uploading photo...', type: 'success' });
                          const formData = new FormData();
                          formData.append('poster', file);
                          
                          try {
                            const res = await api.post('/events/upload-poster', formData, {
                              headers: { 'Content-Type': 'multipart/form-data' }
                            });
                            if (res.data.success) {
                              setLeadershipForm(prev => ({ ...prev, photo: res.data.url }));
                              setMsg({ text: 'Photo uploaded successfully!', type: 'success' });
                            }
                          } catch (err) {
                            setMsg({ text: err.response?.data?.message || 'Photo upload failed.', type: 'error' });
                          }
                        }}
                      />
                    </label>
                    {leadershipForm.photo && (
                      <div className="flex items-center gap-2">
                        <img src={leadershipForm.photo} alt="Preview" className="w-10 h-10 object-cover rounded border border-white/10" />
                        <button 
                          type="button" 
                          onClick={() => setLeadershipForm(prev => ({ ...prev, photo: '' }))}
                          className="text-red-400 hover:text-red-500 text-xxs uppercase font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-neon-orange border border-neon-orange text-white font-bebas text-lg uppercase tracking-wider rounded cursor-pointer transition-all"
                  >
                    Save Profile
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowLeadershipForm(false);
                      setEditingLeadership(null);
                    }}
                    className="px-6 py-2 bg-transparent border border-white/10 text-gray-400 font-bebas text-lg uppercase tracking-wider rounded transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* LIST OF LEADERSHIP */}
            <div className="bg-bg-card border border-white/5 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs text-gray-300">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-white font-bebas text-sm tracking-wider uppercase">
                    <th className="p-4">Name</th>
                    <th className="p-4">Position</th>
                    <th className="p-4">Dance Style</th>
                    <th className="p-4">Order</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leadership.length > 0 ? (
                    leadership.map((lead) => (
                      <tr key={lead._id} className="border-b border-white/5 hover:bg-white/[0.01]">
                        <td className="p-4 font-semibold text-white">
                          <div className="flex items-center gap-3">
                            <img src={lead.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} alt="" className="w-7 h-7 rounded object-cover" />
                            <span>{lead.name}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-xxs bg-neon-cyan/20 text-neon-cyan font-semibold px-2 py-0.5 rounded uppercase">
                            {lead.position}
                          </span>
                        </td>
                        <td className="p-4">{lead.danceStyle || 'N/A'}</td>
                        <td className="p-4 font-mono">{lead.order}</td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleEditLeadershipClick(lead)}
                            className="p-2 text-gray-400 hover:text-neon-orange bg-white/5 border border-white/5 rounded transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteLeadership(lead._id)}
                            className="p-2 text-red-400 hover:text-red-500 bg-red-500/5 hover:bg-red-500/10 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500">No leadership profiles recorded yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default AdminDashboard;
