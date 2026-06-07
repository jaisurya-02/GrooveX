import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Trophy, Calendar, Users, Music, Flame, Award, Heart, MessageSquare, MapPin, Sparkles, Mail } from 'lucide-react';
import api from '../services/api';
import groovexTeamImg from '../assets/GrooveX_Team.jpg';

const Home = () => {
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [leadership, setLeadership] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    // Fetch Homepage data
    const fetchHomeData = async () => {
      try {
        const eventsRes = await api.get('/events');
        if (eventsRes.data.success) {
          const allEvents = eventsRes.data.data;
          const now = new Date();
          const upcoming = allEvents.filter(e => new Date(e.date) >= now).slice(0, 3);
          const completed = allEvents.filter(e => new Date(e.date) < now).slice(0, 4);
          setUpcomingEvents(upcoming);
          setPastEvents(completed);
        }
      } catch (err) { console.error('Events load error:', err); }

      try {
        const leadersRes = await api.get('/leadership');
        if (leadersRes.data.success) setLeadership(leadersRes.data.data);
      } catch (err) { console.error('Leadership load error:', err); }

      try {
        const achRes = await api.get('/achievements');
        if (achRes.data.success) setAchievements(achRes.data.data.slice(0, 3));
      } catch (err) { console.error('Achievements load error:', err); }

      try {
        const galleryRes = await api.get('/gallery');
        if (galleryRes.data.success) setAlbums(galleryRes.data.data.slice(0, 2));
      } catch (err) { console.error('Gallery load error:', err); }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="relative overflow-hidden min-h-screen">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex flex-col justify-center items-center text-center px-6 py-20">
        
        {/* Dynamic spot glow */}
        <div className="absolute top-[20%] w-[500px] h-[500px] bg-neon-orange/10 rounded-full blur-[120px] animate-pulse" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="z-10"
        >
          <span className="text-neon-cyan tracking-widest text-xs md:text-sm font-semibold uppercase mb-4 block neon-glow-cyan">
            Sri Eshwar College of Engineering
          </span>
          
          <h1 className="font-anton text-8xl md:text-9xl text-white tracking-widest leading-none mb-4 select-none">
            GROOVE<span className="text-neon-orange neon-glow-orange animate-pulse">X</span>
          </h1>

          <div className="flex justify-center items-center gap-4 mb-8 font-bebas text-2xl md:text-3xl tracking-widest text-gray-300">
            <span>MOVE.</span>
            <span className="w-1.5 h-1.5 rounded-full bg-neon-purple" />
            <span className="text-neon-purple neon-glow-purple">PERFORM.</span>
            <span className="w-1.5 h-1.5 rounded-full bg-neon-orange" />
            <span>INSPIRE.</span>
          </div>

          <p className="max-w-md mx-auto text-sm md:text-base text-muted-text font-light tracking-wide mb-10 leading-relaxed">
            The official crew pushing the limits of rhythm, performance, and street dance culture.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/events"
              className="w-full sm:w-auto px-8 py-3 bg-neon-orange border border-neon-orange text-white font-bebas text-xl tracking-wider uppercase rounded hover:bg-transparent hover:text-neon-orange hover:neon-border-orange transition-all duration-300 flex items-center justify-center gap-2"
            >
              Explore Showdowns
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/members"
              className="w-full sm:w-auto px-8 py-3 bg-transparent border border-white/10 text-white font-bebas text-xl tracking-wider uppercase rounded hover:border-neon-purple hover:text-neon-purple transition-all duration-300"
            >
              Meet The Crew
            </Link>
          </div>
        </motion.div>

        {/* Scroll hint */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-5 h-8 border border-white/20 rounded-full flex justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-neon-orange" />
          </div>
        </div>

      </section>

      {/* 2. ABOUT SECTION */}
      <section className="py-24 px-6 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <span className="font-bebas text-xl tracking-widest text-neon-purple uppercase">THE LEGACY</span>
            <h2 className="font-anton text-5xl md:text-6xl text-white tracking-wider uppercase">
              ABOUT <span className="text-neon-cyan neon-glow-cyan">GROOVEX</span>
            </h2>
            <div className="h-1 w-20 bg-neon-purple rounded" />
            <p className="text-muted-text font-light text-base leading-relaxed">
              Formed as the premier artistic group of SECE, GrooveX has evolved from a small choreography squad into a powerhouse dance crew competing in national arenas. We blend street techniques, urban choreography, and expressive contemporary movements to set stages on fire.
            </p>
            <p className="text-muted-text font-light text-base leading-relaxed">
              We live by the code of commitment, artistic expression, and intense physical discipline. Our practice hall is a workspace of creativity where members push boundaries and form lifetime bonds.
            </p>
            
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="p-4 bg-bg-card border border-white/5 rounded">
                <h4 className="font-bebas text-3xl text-neon-orange">30+</h4>
                <p className="text-xs text-gray-400 font-light mt-1">Active Performers</p>
              </div>
              <div className="p-4 bg-bg-card border border-white/5 rounded">
                <h4 className="font-bebas text-3xl text-neon-cyan">15+</h4>
                <p className="text-xs text-gray-400 font-light mt-1 font-poppins">Trophy Wins</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-neon-orange to-neon-purple rounded-lg blur opacity-30 animate-pulse" />
            <img 
              src={groovexTeamImg} 
              alt="GrooveX Performance" 
              className="relative w-full h-[400px] object-cover rounded-lg border border-white/10"
            />
          </motion.div>

        </div>
      </section>

      {/* 3. UPCOMING EVENTS SECTION */}
      <section className="py-24 bg-bg-card/50 border-y border-white/5 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <span className="font-bebas text-xl tracking-widest text-neon-orange uppercase">NEXT BATTLES</span>
              <h2 className="font-anton text-5xl md:text-6xl text-white tracking-wider uppercase mt-1">
                UPCOMING <span className="text-neon-orange neon-glow-orange">SHOWDOWNS</span>
              </h2>
            </div>
            <Link 
              to="/events" 
              className="mt-4 md:mt-0 text-neon-cyan hover:underline text-sm font-medium tracking-wider uppercase flex items-center gap-1.5 group"
            >
              All Events 
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className={`grid grid-cols-1 gap-8 justify-center ${
            upcomingEvents.length === 1 ? 'md:grid-cols-1 max-w-sm mx-auto' :
            upcomingEvents.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' : 'md:grid-cols-3'
          }`}>
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <div 
                  key={event._id}
                  className="bg-bg-card border border-white/5 rounded-lg overflow-hidden group hover:border-neon-orange/40 transition-all duration-300"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={event.poster || 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&auto=format&fit=crop&q=80'} 
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-4 right-4 bg-[#050505]/80 backdrop-blur-sm border border-neon-orange/50 text-neon-orange font-bebas text-xs px-2.5 py-1 rounded">
                      {event.eventType}
                    </span>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold text-white group-hover:text-neon-orange transition-colors truncate">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-muted-text font-light">
                      <span className="flex items-center gap-1">
                        <Calendar size={13} className="text-neon-cyan" />
                        {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1 truncate max-w-[150px]">
                        <MapPin size={13} className="text-neon-cyan" />
                        {event.venue.split(',')[0]}
                      </span>
                    </div>
                    <p className="text-xs text-muted-text font-light line-clamp-2 leading-relaxed">
                      {event.description}
                    </p>
                    <Link
                      to={`/events/${event._id}`}
                      className="w-full text-center py-2.5 border border-white/10 hover:border-neon-orange hover:bg-neon-orange text-white font-bebas text-base tracking-wider uppercase rounded block transition-all duration-300"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 border border-dashed border-white/10 rounded-lg text-muted-text text-sm font-light">
                No upcoming events listed at the moment. Check back soon!
              </div>
            )}
          </div>

        </div>
      </section>

      {/* 4. PAST PERFORMANCES */}
      <section className="py-24 px-6 max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <span className="font-bebas text-xl tracking-widest text-neon-purple uppercase">THE GLORY</span>
          <h2 className="font-anton text-5xl md:text-6xl text-white tracking-wider uppercase mt-1">
            PAST <span className="text-neon-purple neon-glow-purple">PERFORMANCES</span>
          </h2>
          <div className="h-1 w-20 bg-neon-purple mx-auto rounded mt-3" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {pastEvents.length > 0 ? (
            pastEvents.map((perf, i) => (
              <div 
                key={perf._id}
                className={`bg-bg-card border border-white/5 rounded-lg overflow-hidden group hover:border-neon-purple/40 transition-all duration-300 ${
                  i === 0 ? 'md:col-span-2 md:row-span-2' : ''
                }`}
              >
                <div className={`relative overflow-hidden ${i === 0 ? 'h-[420px]' : 'h-[180px]'}`}>
                  <img 
                    src={perf.poster || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80'} 
                    alt={perf.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent flex flex-col justify-end p-6">
                    <span className="text-xxs text-neon-cyan uppercase font-semibold tracking-wider">
                      {perf.eventType} • {new Date(perf.date).getFullYear()}
                    </span>
                    <h3 className="text-lg md:text-xl font-bold text-white mt-1 group-hover:text-neon-purple transition-colors truncate">
                      {perf.title}
                    </h3>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-4 text-center py-12 border border-dashed border-white/10 rounded-lg text-muted-text text-sm font-light">
              Records are being catalogued. Check back later!
            </div>
          )}
        </div>
      </section>

      {/* 5. LEADERSHIP TEAM */}
      <section className="py-24 bg-bg-card/50 border-t border-white/5 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <span className="font-bebas text-xl tracking-widest text-neon-orange uppercase">CREW DIRECTORS</span>
            <h2 className="font-anton text-5xl md:text-6xl text-white tracking-wider uppercase mt-1">
              LEADERSHIP <span className="text-neon-orange neon-glow-orange">TEAM</span>
            </h2>
            <div className="h-1 w-20 bg-neon-orange mx-auto rounded mt-3" />
          </div>

          <div className={`grid grid-cols-1 gap-8 justify-center ${
            leadership.length === 1 ? 'md:grid-cols-1 max-w-sm mx-auto' :
            leadership.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' :
            leadership.length === 3 ? 'md:grid-cols-3 max-w-5xl mx-auto' : 'md:grid-cols-4'
          }`}>
            {leadership.length > 0 ? (
              leadership.map((leader) => (
                <div 
                  key={leader._id}
                  className="bg-bg-card border border-white/5 rounded-lg overflow-hidden group hover:border-neon-orange/40 transition-all duration-300 relative"
                >
                  <div className="h-[280px] overflow-hidden relative">
                    <img 
                      src={leader.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'} 
                      alt={leader.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg-card via-transparent to-transparent" />
                  </div>
                  
                  <div className="p-5 text-center -mt-6 relative bg-bg-card rounded-t-lg">
                    <h3 className="text-lg font-bold text-white group-hover:text-neon-orange transition-colors truncate">
                      {leader.name}
                    </h3>
                    <p className="text-xxs tracking-widest text-neon-cyan uppercase font-semibold mt-1">
                      {leader.position}
                    </p>
                    <p className="text-xxs text-gray-400 mt-2 italic font-light truncate">
                      {leader.danceStyle || 'Street Choreography'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-4 text-center py-12 text-muted-text text-sm font-light">
                Leadership details are being updated.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. TROPHIES AND TIMELINE */}
      <section className="py-24 px-6 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
          
          <div className="space-y-6">
            <span className="font-bebas text-xl tracking-widest text-neon-purple uppercase">THE REPUTATION</span>
            <h2 className="font-anton text-5xl text-white tracking-wider uppercase">
              CREW <span className="text-neon-purple neon-glow-purple">ACHIEVEMENTS</span>
            </h2>
            <p className="text-muted-text text-sm font-light leading-relaxed">
              We compete to win. Through discipline and choreography, GrooveX has established itself as one of the major force-multipliers on the college cultural map. Explore our legacy of accolades.
            </p>
            <Link
              to="/achievements"
              className="inline-flex items-center gap-1 text-neon-cyan hover:underline font-bebas text-lg uppercase tracking-wider"
            >
              Full Timeline
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {achievements.length > 0 ? (
              achievements.map((ach) => (
                <div 
                  key={ach._id}
                  className="bg-bg-card border border-white/5 rounded-lg p-5 flex items-start gap-5 hover:border-neon-purple/30 transition-colors"
                >
                  <div className="w-12 h-12 rounded bg-neon-purple/10 border border-neon-purple/20 flex items-center justify-center shrink-0">
                    <Trophy className="text-neon-purple" size={24} />
                  </div>
                  <div>
                    <span className="text-xxs text-neon-cyan font-bold tracking-wider uppercase">
                      {ach.type} • {new Date(ach.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                    </span>
                    <h4 className="text-base font-bold text-white mt-1 uppercase">{ach.title}</h4>
                    <p className="text-xs text-muted-text font-light mt-1">{ach.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-muted-text text-sm font-light">
                Achievements listing will load here shortly.
              </div>
            )}
          </div>

        </div>
      </section>

      {/* 7. JOIN GROOVEX (Auditions CTA) */}
      <section className="py-24 bg-gradient-to-r from-neon-orange/20 via-black to-neon-purple/20 border-y border-white/5 text-center px-6 relative z-10">
        <div className="max-w-3xl mx-auto space-y-6">
          <Sparkles className="text-neon-orange mx-auto animate-pulse" size={32} />
          <h2 className="font-anton text-5xl md:text-6xl text-white tracking-wider uppercase">
            ARE YOU THE NEXT <span className="text-neon-cyan neon-glow-cyan">GROOVER?</span>
          </h2>
          <p className="text-muted-text text-sm md:text-base font-light leading-relaxed max-w-lg mx-auto">
            GrooveX holds major auditions annually. If you have the passion, the timing, and the drive to perform, we want to see you on the stage.
          </p>
          <div className="pt-4">
            <Link
              to="/events"
              className="inline-block px-8 py-3 bg-white text-black hover:bg-gray-100 font-bebas text-xl tracking-wider uppercase rounded shadow-lg transition-all"
            >
              Register for Auditions
            </Link>
          </div>
        </div>
      </section>

      {/* 8. CONTACT INFO PREVIEW */}
      <section className="py-24 px-6 max-w-7xl mx-auto relative z-10" id="contact">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          <div className="space-y-6">
            <span className="font-bebas text-xl tracking-widest text-neon-cyan uppercase">TALK TO US</span>
            <h2 className="font-anton text-5xl text-white tracking-wider uppercase">
              CONTACT <span className="text-neon-cyan neon-glow-cyan">THE CREW</span>
            </h2>
            <p className="text-muted-text text-sm font-light leading-relaxed">
              Have questions about registration, collaboration, choreography bookings, or rehearsals? Write to us or meet us directly at our training venue on campus.
            </p>
            
            <div className="space-y-4 pt-4 text-sm text-gray-300">
              <div className="flex items-center gap-3">
                <MapPin className="text-neon-orange" size={20} />
                <span>Practice Room 2, A-Block Basement, Sri Eshwar Campus</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="text-neon-orange" size={20} />
                <span>groovex@sece.ac.in</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="text-neon-orange" size={20} />
                <span>Coordinators: Sanjay (President), Rahul (Choreo Lead)</span>
              </div>
            </div>
          </div>

          <form className="bg-bg-card border border-white/5 rounded-lg p-8 space-y-5 relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-cyan" />
            <h3 className="font-bebas text-2xl tracking-wide text-white">Send a Message</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xxs uppercase tracking-wider text-gray-400">Name</label>
                <input 
                  type="text" 
                  className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan"
                  placeholder="Your Name"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xxs uppercase tracking-wider text-gray-400">Email</label>
                <input 
                  type="email" 
                  className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan"
                  placeholder="student@sece.ac.in"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Message</label>
              <textarea 
                rows="4"
                className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan resize-none"
                placeholder="Write your query..."
              />
            </div>

            <button
              type="button"
              onClick={() => alert('Message sending is a mock action for showcase. In production, this forwards to the coordinator inbox.')}
              className="w-full py-2.5 bg-neon-cyan border border-neon-cyan text-black font-bebas text-lg tracking-wider uppercase rounded hover:bg-transparent hover:text-neon-cyan transition-all"
            >
              Submit Enquiry
            </button>
          </form>

        </div>
      </section>

    </div>
  );
};

export default Home;
