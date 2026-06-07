import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Bell, History, User, Save, Sparkles, CheckCircle, Clock, Upload, Trash2, Award } from 'lucide-react';
import api from '../services/api';

const MemberDashboard = () => {
  const { user, member, updateMemberState } = useAuth();
  
  // Tab control
  const [activeTab, setActiveTab] = useState('schedule'); // schedule, announcements, history, profile
  
  // Data lists
  const [schedules, setSchedules] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  
  // Profile edit fields
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [danceStyles, setDanceStyles] = useState('');
  const [profileImage, setProfileImage] = useState('');
  
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Populate form if member data exists
    if (member) {
      setRollNumber(member.rollNumber || '');
      setDepartment(member.department || '');
      setYear(member.year || '');
      setDanceStyles(member.danceStyles ? member.danceStyles.join(', ') : '');
      setProfileImage(member.profileImage || '');
    }
  }, [member]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch practice schedules (internal events)
      const eventsRes = await api.get('/events?visibility=internal');
      if (eventsRes.data.success) {
        setSchedules(eventsRes.data.data);
      }

      // 2. Fetch announcements (public + internal)
      const annRes = await api.get('/announcements');
      if (annRes.data.success) {
        setAnnouncements(annRes.data.data);
      }

      // 3. Fetch user registrations history
      const regRes = await api.get('/registrations/my');
      if (regRes.data.success) {
        setRegistrations(regRes.data.data);
      }
    } catch (err) {
      console.error('Error loading dashboard datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setMsg({ text: 'Uploading profile image...', type: 'success' });
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await api.post('/members/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setProfileImage(res.data.url);
        setMsg({ text: 'Profile image uploaded successfully! Save profile to commit changes.', type: 'success' });
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Profile image upload failed.', type: 'error' });
    }
  };

  const handleCancelRegistration = async (regId) => {
    if (!window.confirm('Are you sure you want to cancel your registration?')) return;
    try {
      const res = await api.delete(`/registrations/${regId}`);
      if (res.data.success) {
        setMsg({ text: 'Registration cancelled successfully.', type: 'success' });
        // Reload registrations listing
        const regRes = await api.get('/registrations/my');
        if (regRes.data.success) {
          setRegistrations(regRes.data.data);
        }
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to cancel registration.', type: 'error' });
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setMsg({ text: '', type: '' });
    try {
      if (!member) {
        // Create profile if none exists
        const res = await api.post('/members', {
          email: user.email,
          name: user.name,
          rollNumber,
          department,
          year,
          danceStyles: danceStyles.split(',').map(s => s.trim()).filter(Boolean),
          profileImage
        });
        if (res.data.success) {
          updateMemberState(res.data.data);
          setMsg({ text: 'Profile initialized successfully!', type: 'success' });
        }
      } else {
        // Edit existing profile
        const res = await api.put(`/members/${member._id}`, {
          rollNumber,
          department,
          year,
          danceStyles: danceStyles.split(',').map(s => s.trim()).filter(Boolean),
          profileImage
        });
        if (res.data.success) {
          updateMemberState(res.data.data);
          setMsg({ text: 'Profile updated successfully!', type: 'success' });
        }
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Error saving profile details.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-t-neon-purple border-r-neon-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-6 max-w-6xl mx-auto relative z-10">
      
      {/* HEADER CARD */}
      <div className="bg-bg-card border border-white/5 rounded-xl p-8 mb-10 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-neon-purple" />
        <div className="w-20 h-20 rounded-full border-2 border-neon-purple overflow-hidden shrink-0 bg-black">
          <img
            src={profileImage || user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
            alt={user.name}
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="text-center md:text-left space-y-1.5 flex-grow">
          <span className="text-xxs tracking-widest text-neon-cyan font-bold uppercase">GrooveX Crew Hub</span>
          <h1 className="font-anton text-4xl text-white uppercase tracking-wider">{user.name}</h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs text-gray-400 font-light pt-1">
            <span>Role: <strong className="text-neon-purple capitalize">{user.role}</strong></span>
            {member && (
              <>
                <span>• Dept: <strong className="text-white">{member.department} ({member.year} yr)</strong></span>
                <span>• Stages: <strong className="text-white">{member.performanceCount} performances</strong></span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-white/5 mb-8 overflow-x-auto gap-4">
        {[
          { id: 'schedule', label: 'Practice Schedule', icon: <Calendar size={16} /> },
          { id: 'announcements', label: 'Notices', icon: <Bell size={16} /> },
          { id: 'history', label: 'My Registrations', icon: <History size={16} /> },
          { id: 'stats', label: 'Active Participation', icon: <Award size={16} /> },
          { id: 'profile', label: 'Edit Profile', icon: <User size={16} /> }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => {
              setActiveTab(t.id);
              setMsg({ text: '', type: '' });
            }}
            className={`flex items-center gap-2 py-3 px-4 font-bebas text-lg tracking-wider uppercase border-b-2 transition-all whitespace-nowrap ${
              activeTab === t.id
                ? 'border-neon-purple text-neon-purple neon-glow-purple font-bold'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB PANELS */}
      <div className="min-h-[40vh]">
        
        {/* SCHEDULE TAB */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Practice & Rehearsals</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {schedules.length > 0 ? (
                schedules.map((item) => (
                  <div key={item._id} className="bg-bg-card border border-white/5 rounded-lg p-6 space-y-4 hover:border-neon-purple/35 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg font-bold text-white uppercase truncate">{item.title}</h3>
                      <span className="bg-neon-purple/20 text-neon-purple font-bebas text-xs px-2.5 py-0.5 rounded border border-neon-purple/30">
                        {item.eventType}
                      </span>
                    </div>
                    
                    <p className="text-xs text-muted-text font-light leading-relaxed">{item.description}</p>
                    
                    <div className="pt-2 text-xxs text-gray-400 space-y-1.5 border-t border-white/5">
                      <p>🗓️ {new Date(item.date).toLocaleString(undefined, { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      <p>📍 {item.venue}</p>
                      {item.requirements && <p className="text-neon-cyan">⚠️ Note: {item.requirements}</p>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-12 border border-dashed border-white/10 rounded-lg text-muted-text text-sm font-light">
                  No internal schedules listed. Take some rest!
                </div>
              )}
            </div>
          </div>
        )}

        {/* ANNOUNCEMENTS TAB */}
        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Internal Bulletins</h2>
            <div className="space-y-4">
              {announcements.length > 0 ? (
                announcements.map((item) => (
                  <div key={item._id} className="bg-bg-card border border-white/5 rounded-lg p-6 relative">
                    {item.visibility === 'internal' && (
                      <span className="absolute top-4 right-4 bg-neon-purple/20 border border-neon-purple/30 text-neon-purple text-xxs font-bold px-2 py-0.5 rounded">
                        Members Only
                      </span>
                    )}
                    <span className="text-xxs text-neon-cyan font-bold tracking-wider uppercase block">{item.category}</span>
                    <h3 className="text-lg font-bold text-white uppercase mt-1">{item.title}</h3>
                    <p className="text-xs text-muted-text font-light leading-relaxed mt-2 whitespace-pre-line">{item.content}</p>
                    <span className="text-[10px] text-gray-500 font-light mt-4 block">
                      Posted on {new Date(item.createdAt).toLocaleDateString()} by {item.author?.name || 'Admin'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 border border-dashed border-white/10 rounded-lg text-muted-text text-sm font-light">
                  No notices posted recently.
                </div>
              )}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Your Registrations History</h2>
            <div className="bg-bg-card border border-white/5 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-xs text-gray-300">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-white font-bebas text-sm tracking-wider uppercase">
                    <th className="p-4">Event Name</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.length > 0 ? (
                    registrations.map((reg) => (
                      <tr key={reg._id} className="border-b border-white/5 hover:bg-white/[0.01]">
                        <td className="p-4 font-semibold text-white">{reg.event?.title || 'Unknown Event'}</td>
                        <td className="p-4">{reg.event?.date ? new Date(reg.event.date).toLocaleDateString() : 'N/A'}</td>
                        <td className="p-4 capitalize">{reg.event?.eventType || 'N/A'}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded font-semibold capitalize ${
                            reg.status === 'accepted' ? 'text-green-400 bg-green-500/10' : reg.status === 'rejected' ? 'text-red-400 bg-red-500/10' : 'text-neon-orange bg-neon-orange/10'
                          }`}>
                            {reg.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleCancelRegistration(reg._id)}
                            className="text-red-400 hover:text-red-500 bg-red-500/5 hover:bg-red-500/10 px-2.5 py-1 rounded transition-colors text-xxs uppercase font-semibold border border-red-500/10 hover:border-red-500/30 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center p-8 text-gray-500 font-light">
                        You have not registered for any events yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STATS TAB */}
        {activeTab === 'stats' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-bg-card border border-white/5 rounded-xl p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-neon-purple" />
              <h2 className="font-bebas text-2xl tracking-wide text-white uppercase">Participation Statistics</h2>
              <p className="text-xs text-gray-400 font-light mt-1">Track your registrations, event attendance, and official stage metrics.</p>
            </div>

            {/* STATS GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                {
                  label: 'Total Registered Shows',
                  value: registrations.length,
                  color: 'text-neon-cyan',
                  borderColor: 'border-neon-cyan/20',
                  bgGlow: 'shadow-neon-cyan/5'
                },
                {
                  label: 'Accepted Participations',
                  value: registrations.filter(r => r.status === 'accepted').length,
                  color: 'text-green-400',
                  borderColor: 'border-green-500/20',
                  bgGlow: 'shadow-green-500/5'
                },
                {
                  label: 'Pending Approvals',
                  value: registrations.filter(r => r.status === 'pending').length,
                  color: 'text-neon-orange',
                  borderColor: 'border-neon-orange/20',
                  bgGlow: 'shadow-neon-orange/5'
                },
                {
                  label: 'Official Stage Performances',
                  value: member?.performanceCount || 0,
                  color: 'text-neon-purple',
                  borderColor: 'border-neon-purple/20',
                  bgGlow: 'shadow-neon-purple/5'
                }
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className={`bg-bg-card border ${stat.borderColor} rounded-xl p-5 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${stat.bgGlow}`}
                >
                  <span className="text-xxs tracking-wider text-gray-400 uppercase block font-medium">
                    {stat.label}
                  </span>
                  <span className={`font-bebas text-4xl mt-2 block ${stat.color}`}>
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>

            {/* PARTICIPATED EVENTS */}
            <div className="space-y-5">
              <h3 className="font-bebas text-xl text-white tracking-wider uppercase">Events You Participated In</h3>
              
              {registrations.filter(r => r.status === 'accepted').length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {registrations
                    .filter(r => r.status === 'accepted')
                    .map((reg) => (
                      <div 
                        key={reg._id} 
                        className="bg-bg-card border border-green-500/10 rounded-lg p-5 flex flex-col justify-between hover:border-green-500/35 transition-all"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-4">
                            <h4 className="text-base font-bold text-white uppercase">{reg.event?.title || 'Unknown Event'}</h4>
                            <span className="bg-green-500/10 border border-green-500/20 text-green-400 font-bebas text-xs px-2.5 py-0.5 rounded uppercase">
                              {reg.event?.eventType || 'Show'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 font-light line-clamp-2 leading-relaxed">{reg.event?.description || 'No description provided.'}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xxs text-gray-400">
                          <div className="space-y-1">
                            <div>🗓️ {reg.event?.date ? new Date(reg.event.date).toLocaleDateString() : 'N/A'}</div>
                            <div>📍 {reg.event?.venue || 'N/A'}</div>
                          </div>
                          <span className="bg-green-500/20 text-green-400 font-bold px-2.5 py-1 rounded border border-green-500/30 flex items-center gap-1.5 uppercase font-semibold">
                            <CheckCircle size={10} />
                            Participated
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-12 border border-dashed border-white/10 rounded-lg text-muted-text text-sm font-light">
                  No official show participations recorded yet. Register for upcoming events and get accepted to build your record!
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl bg-bg-card border border-white/5 rounded-xl p-8 relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-purple" />
            
            <h2 className="font-bebas text-2xl tracking-wide text-white uppercase mb-6">Manage Crew Member Profile</h2>

            {msg.text && (
              <div className={`mb-6 p-4 rounded text-xs font-light ${
                msg.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {msg.text}
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-5 text-sm text-gray-300">
              
              {/* PROFILE IMAGE UPLOAD SECTION */}
              <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-lg bg-white/[0.01] border border-white/5 mb-6">
                <div className="relative group w-24 h-24 rounded-full border border-white/10 overflow-hidden flex items-center justify-center bg-[#050505] shrink-0">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Avatar Preview"
                      className="w-full h-full object-cover group-hover:opacity-40 transition-opacity"
                    />
                  ) : (
                    <div className="text-gray-500">
                      <User size={36} />
                    </div>
                  )}
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer text-xxs font-semibold uppercase tracking-wider text-white">
                    <Upload size={14} className="text-neon-purple animate-bounce" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                  </label>
                </div>
                <div className="space-y-1.5 text-center sm:text-left">
                  <h3 className="font-bebas text-lg tracking-wider text-white uppercase">Profile Photo</h3>
                  <p className="text-xxs text-gray-400 font-light leading-relaxed">
                    Upload a high-quality JPG, PNG, or WEBP image. Max size: 25MB.
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                    <label className="px-3 py-1.5 bg-white/5 border border-white/10 hover:border-neon-purple/50 rounded text-xxs text-gray-300 font-medium cursor-pointer transition-all flex items-center gap-1.5">
                      <Upload size={12} className="text-neon-purple" />
                      Choose File
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </label>
                    {profileImage && (
                      <button
                        type="button"
                        onClick={() => setProfileImage('')}
                        className="px-3 py-1.5 bg-red-500/5 border border-red-500/10 hover:border-red-500 text-xxs text-red-400 hover:text-white rounded font-medium transition-all"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xxs uppercase tracking-wider text-gray-400">Roll Number</label>
                  <input
                    type="text"
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-purple"
                    placeholder="e.g. 22EC104"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xxs uppercase tracking-wider text-gray-400">Department</label>
                  <select
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-neon-purple"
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
              </div>

              <div className="space-y-1.5">
                <label className="text-xxs uppercase tracking-wider text-gray-400">Academic Year</label>
                <select
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-neon-purple"
                >
                  <option value="">Select Year</option>
                  <option value="I">1st Year (I)</option>
                  <option value="II">2nd Year (II)</option>
                  <option value="III">3rd Year (III)</option>
                  <option value="IV">4th Year (IV)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xxs uppercase tracking-wider text-gray-400">Dance Style Specialities (comma separated)</label>
                <input
                  type="text"
                  required
                  value={danceStyles}
                  onChange={(e) => setDanceStyles(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-purple"
                  placeholder="Hip-Hop, Contemporary, Locking"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-neon-purple text-white font-bebas text-xl tracking-wider uppercase rounded shadow-lg hover:bg-transparent hover:text-neon-purple hover:neon-border-purple border border-neon-purple transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save size={18} />
                Save Profile
              </button>

            </form>
          </div>
        )}

      </div>

    </div>
  );
};

export default MemberDashboard;
