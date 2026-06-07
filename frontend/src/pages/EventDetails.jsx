import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Sparkles, User, Info, Clock, CheckCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const { user, member } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEventDetails = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/events/${id}`);
        if (response.data.success) {
          setEvent(response.data.data);
        }
      } catch (err) {
        setError('Failed to load event details.');
        console.error(err);
      }

      // Check registration status and fetch participants if authorized
      if (user) {
        try {
          const regRes = await api.get('/registrations/my');
          if (regRes.data.success) {
            const matches = regRes.data.data.find(r => r.event._id === id);
            if (matches) {
              setIsRegistered(true);
              setRegistrationId(matches._id);
              setRegistrationStatus(matches.status);

              // Members/Admins can see other participants once registered
              if (user.role === 'member' || user.role === 'admin') {
                const participantsRes = await api.get(`/registrations/event/${id}`);
                if (participantsRes.data.success) {
                  setParticipants(participantsRes.data.data);
                }
              }
            }
          }
        } catch (err) {
          console.error('Error fetching registration or participants details:', err);
        }
      }
      setLoading(false);
    };

    fetchEventDetails();
  }, [id, user]);

  const handleCancelRegistration = async () => {
    if (!window.confirm('Are you sure you want to cancel your registration for this event?')) return;
    try {
      const res = await api.delete(`/registrations/${registrationId}`);
      if (res.data.success) {
        setIsRegistered(false);
        setRegistrationId('');
        setRegistrationStatus('');
        setParticipants([]);
      }
    } catch (err) {
      console.error('Error cancelling registration:', err);
      alert(err.response?.data?.message || 'Failed to cancel registration.');
    }
  };

  const handleInstantRegister = async () => {
    if (!member) {
      alert('Error: Crew Member profile details not found. Please set up your profile first.');
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.post('/registrations', {
        eventId: id,
        rollNumber: member.rollNumber || 'N/A',
        department: member.department || 'N/A',
        year: member.year || 'I',
        phoneNumber: '0000000000', // Member profiles do not store phone number
        danceStyle: member.danceStyles && member.danceStyles.length > 0 ? member.danceStyles.join(', ') : 'N/A',
        previousExperience: 'Active GrooveX Crew Member'
      });

      if (res.data.success) {
        setIsRegistered(true);
        setRegistrationStatus('accepted');
        setRegistrationId(res.data.data._id);
        
        // Fetch participants roster since now registered
        const participantsRes = await api.get(`/registrations/event/${id}`);
        if (participantsRes.data.success) {
          setParticipants(participantsRes.data.data);
        }
        alert('Successfully registered for this event!');
      }
    } catch (err) {
      console.error('Error during instant registration:', err);
      alert(err.response?.data?.message || 'Instant registration failed.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-2xl font-bold text-red-500">Event Not Found</h2>
        <p className="text-gray-400 mt-2">The event does not exist or has been deleted.</p>
        <Link to="/events" className="mt-6 px-6 py-2 bg-white text-black font-bebas text-lg rounded">
          Back to Events
        </Link>
      </div>
    );
  }

  const isPast = new Date() > new Date(event.date);
  const isDeadlinePassed = new Date() > new Date(event.registrationDeadline);
  const formattedDate = new Date(event.date).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const formattedDeadline = new Date(event.registrationDeadline).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="min-h-screen py-16 px-6 max-w-5xl mx-auto relative z-10">
      
      {/* Back button */}
      <Link to="/events" className="text-neon-cyan hover:underline text-sm font-medium uppercase tracking-wider mb-8 inline-block">
        ← Back to Events
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-4">
        
        {/* BANNER / IMAGE */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative h-[320px] md:h-[400px] overflow-hidden rounded-xl border border-white/5 bg-black">
            <img
              src={event.poster || 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=800&auto=format&fit=crop&q=80'}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-6 left-6 flex gap-2">
              <span className="bg-neon-orange text-white font-bebas text-sm px-3.5 py-1 rounded shadow-md">
                {event.eventType}
              </span>
              {event.visibility === 'internal' && (
                <span className="bg-neon-purple text-white font-bebas text-sm px-3.5 py-1 rounded shadow-md">
                  Crew Only
                </span>
              )}
            </div>
          </div>

          {/* MAIN INFO */}
          <div className="space-y-4">
            <h1 className="font-anton text-4xl md:text-5xl text-white tracking-wide uppercase leading-tight">
              {event.title}
            </h1>
            <div className="h-1 w-20 bg-neon-orange rounded" />
            
            <p className="text-gray-300 font-light text-sm md:text-base leading-relaxed whitespace-pre-line pt-2">
              {event.description}
            </p>
          </div>

          {/* REQUIREMENTS SECTION */}
          {event.requirements && (
            <div className="p-6 rounded-lg bg-bg-card border border-white/5 space-y-3">
              <h3 className="font-bebas text-xl text-white tracking-wider flex items-center gap-2">
                <Info className="text-neon-cyan" size={18} />
                PERFORMANCE REQUIREMENTS & CRITERIA
              </h3>
              <p className="text-xs text-muted-text font-light leading-relaxed whitespace-pre-line">
                {event.requirements}
              </p>
            </div>
          )}

          {/* PARTICIPANTS LIST PANEL (For Registered Members/Admins) */}
          {user && (user.role === 'member' || user.role === 'admin') && isRegistered && (
            <div className="p-6 rounded-lg bg-bg-card border border-white/5 space-y-4">
              <h3 className="font-bebas text-xl text-white tracking-wider flex items-center gap-2">
                <User className="text-neon-cyan" size={18} />
                WHO IS PARTICIPATING ({participants.length})
              </h3>
              
              {participants.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                  {participants.map((part) => (
                    <div 
                      key={part._id} 
                      className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all animate-fade-in"
                    >
                      <img 
                        src={part.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                        alt={part.name} 
                        className="w-8 h-8 rounded-full object-cover border border-white/10 shrink-0" 
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{part.name}</div>
                        <div className="text-[10px] text-gray-400 truncate">{part.department} ({part.year} yr)</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 font-light italic">No other crew members registered yet.</p>
              )}
            </div>
          )}
        </div>

        {/* SIDE BAR / ACTIONS */}
        <div className="space-y-6">
          
          {/* EVENT LOGISTICS CARD */}
          <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-orange" />
            
            <h3 className="font-bebas text-2xl tracking-wide text-white uppercase border-b border-white/5 pb-3">
              Logistics
            </h3>

            <div className="space-y-4 text-xs text-gray-300 font-light">
              <div className="flex gap-3">
                <Calendar className="text-neon-cyan shrink-0" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-xxs">Date & Time</h4>
                  <p className="mt-1">{formattedDate}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="text-neon-cyan shrink-0" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-xxs">Venue</h4>
                  <p className="mt-1">{event.venue}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Clock className="text-neon-cyan shrink-0" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-xxs">Registration Deadline</h4>
                  <p className={`mt-1 ${isDeadlinePassed ? 'text-red-400 font-semibold' : ''}`}>{formattedDeadline}</p>
                </div>
              </div>
            </div>

            {/* DANCE STYLES TAGS */}
            {event.danceStylesNeeded && event.danceStylesNeeded.length > 0 && (
              <div className="pt-4 border-t border-white/5 space-y-2">
                <h4 className="text-xxs font-semibold text-white uppercase tracking-wider">Dance Styles Featured</h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {event.danceStylesNeeded.map((style, idx) => (
                    <span
                      key={idx}
                      className="text-xxs bg-white/5 border border-white/5 px-2 py-0.5 rounded text-neon-cyan"
                    >
                      {style}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ACTION BUTTON / REGISTRATION STATUS */}
          <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-4">
            {isRegistered ? (
              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/35 flex items-center justify-center mx-auto text-green-400">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-white uppercase text-sm">You are registered</h4>
                  <p className="text-xxs mt-1 text-gray-400">
                    Registration Status:{' '}
                    <span className={`font-semibold capitalize ${
                      registrationStatus === 'accepted' ? 'text-green-400' : registrationStatus === 'rejected' ? 'text-red-400' : 'text-neon-orange'
                    }`}>
                      {registrationStatus}
                    </span>
                  </p>
                </div>
                {registrationStatus === 'pending' && (
                  <p className="text-[10px] text-gray-400 font-light leading-relaxed">
                    Our team coordinators are reviewing your submission. Keep checking your inbox!
                  </p>
                )}
                <button
                  onClick={handleCancelRegistration}
                  className="w-full mt-2 py-2 bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white text-red-400 text-xxs font-semibold uppercase rounded transition-all cursor-pointer"
                >
                  Cancel Registration
                </button>
              </div>
            ) : isPast ? (
              <div className="text-center p-4 border border-white/10 rounded text-gray-400 text-xs font-light">
                This event has been completed.
              </div>
            ) : isDeadlinePassed ? (
              <div className="text-center p-4 border border-white/10 rounded text-red-400 text-xs font-semibold">
                Registrations closed (deadline passed).
              </div>
            ) : (
              <button
                onClick={() => {
                  if (!user) {
                    navigate('/login', { state: { from: { pathname: `/events/${id}/register` } } });
                  } else if (user.role === 'member' || user.role === 'admin') {
                    handleInstantRegister();
                  } else {
                    navigate(`/events/${id}/register`);
                  }
                }}
                className="w-full py-3 bg-neon-orange hover:bg-transparent hover:text-neon-orange hover:neon-border-orange text-white font-bebas text-xl tracking-wider uppercase rounded shadow-lg border border-neon-orange transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles size={18} />
                Register Now
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default EventDetails;
