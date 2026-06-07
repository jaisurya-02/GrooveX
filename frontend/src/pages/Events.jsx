import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Sparkles, Filter, Bookmark } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [timeline, setTimeline] = useState('upcoming'); // upcoming or completed
  const [selectedType, setSelectedType] = useState(''); // Auditions, Workshops, Competitions, Rehearsal, etc.
  const [loading, setLoading] = useState(true);

  const eventTypes = [
    { value: '', label: 'All Categories' },
    { value: 'Auditions', label: 'Auditions' },
    { value: 'Workshops', label: 'Workshops' },
    { value: 'Freshers Prelims', label: 'Freshers Prelims' },
    { value: 'Competitions', label: 'Competitions' },
    { value: 'Celebration', label: 'Celebrations' },
    { value: 'Flashmob', label: 'Flashmobs' }
  ];

  // If member or admin, allow filtering internal types
  const isTeamMember = user && (user.role === 'member' || user.role === 'admin');
  const finalEventTypes = isTeamMember 
    ? [...eventTypes, { value: 'Practice', label: 'Practice (Internal)' }, { value: 'Rehearsal', label: 'Rehearsal (Internal)' }, { value: 'Selection Round', label: 'Selection (Internal)' }]
    : eventTypes;

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('timeline', timeline);
      if (selectedType) params.append('type', selectedType);
      
      const response = await api.get(`/events?${params.toString()}`);
      if (response.data.success) {
        setEvents(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [timeline, selectedType, user]);

  return (
    <div className="min-h-screen py-16 px-6 max-w-7xl mx-auto relative z-10">
      
      {/* HEADER */}
      <div className="text-center mb-16">
        <span className="font-bebas text-xl tracking-widest text-neon-orange uppercase">SHOW TIME</span>
        <h1 className="font-anton text-5xl md:text-7xl text-white tracking-wider uppercase mt-2">
          CREW <span className="text-neon-orange neon-glow-orange animate-pulse">EVENTS</span>
        </h1>
        <div className="h-1 w-24 bg-neon-orange mx-auto rounded mt-3" />
        <p className="text-muted-text text-sm max-w-md mx-auto mt-4 font-light leading-relaxed">
          From street cyphers and workshops to official auditions and internal crew rehearsals. Keep tabs on our floor.
        </p>
      </div>

      {/* FILTER & TABS TOOLBAR */}
      <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-bg-card border border-white/5 p-4 rounded-lg mb-12">
        {/* TIMELINE TABS */}
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => setTimeline('upcoming')}
            className={`flex-1 md:flex-initial px-6 py-2.5 rounded font-bebas text-lg tracking-wider uppercase transition-all ${
              timeline === 'upcoming'
                ? 'bg-neon-orange text-white shadow-lg neon-glow-orange'
                : 'bg-[#050505] text-gray-400 border border-white/5 hover:text-white'
            }`}
          >
            Upcoming Showdowns
          </button>
          <button
            onClick={() => setTimeline('completed')}
            className={`flex-1 md:flex-initial px-6 py-2.5 rounded font-bebas text-lg tracking-wider uppercase transition-all ${
              timeline === 'completed'
                ? 'bg-neon-purple text-white shadow-lg neon-glow-purple'
                : 'bg-[#050505] text-gray-400 border border-white/5 hover:text-white'
            }`}
          >
            Past Stages
          </button>
        </div>

        {/* CATEGORY SELECT */}
        <div className="flex items-center gap-3 w-full md:w-64">
          <Filter size={18} className="text-neon-cyan shrink-0" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-neon-cyan transition-all"
          >
            {finalEventTypes.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* EVENTS DISPLAY */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-12 h-12 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
        </div>
      ) : events.length > 0 ? (
        <div className={`grid grid-cols-1 gap-8 justify-center ${
          events.length === 1 ? 'md:grid-cols-1 max-w-sm mx-auto' :
          events.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' : 'md:grid-cols-3'
        }`}>
          {events.map((event) => (
            <div
              key={event._id}
              className="bg-bg-card border border-white/5 rounded-lg overflow-hidden group hover:border-neon-orange/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* POSTER WRAP */}
                <div className="h-52 overflow-hidden relative bg-black">
                  <img
                    src={event.poster || 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&auto=format&fit=crop&q=80'}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="bg-[#050505]/80 backdrop-blur-sm border border-neon-orange/40 text-neon-orange font-bebas text-xs px-2.5 py-0.5 rounded">
                      {event.eventType}
                    </span>
                    {event.visibility === 'internal' && (
                      <span className="bg-neon-purple/80 text-white font-bebas text-xs px-2.5 py-0.5 rounded">
                        Crew-Only
                      </span>
                    )}
                  </div>
                </div>

                {/* INFO */}
                <div className="p-6 space-y-4">
                  <h3 className="text-xl font-bold text-white group-hover:text-neon-orange transition-colors line-clamp-1">
                    {event.title}
                  </h3>
                  
                  <div className="space-y-2 text-xs text-muted-text font-light">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-neon-cyan shrink-0" />
                      <span>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-neon-cyan shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-text font-light line-clamp-2 leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </div>

              {/* ACTION FOOTER */}
              <div className="p-6 pt-0">
                <Link
                  to={`/events/${event._id}`}
                  className="w-full text-center py-2.5 bg-transparent border border-white/10 hover:bg-neon-orange hover:border-neon-orange text-white font-bebas text-base tracking-wider uppercase rounded block transition-all"
                >
                  View Details & Register
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-lg text-muted-text font-light">
          No events were found matching the parameters. Check back soon for cyphers and schedules!
        </div>
      )}
    </div>
  );
};

export default Events;
