import React, { useEffect, useState } from 'react';
import { Award, Trophy, Bookmark, Star, Calendar } from 'lucide-react';
import api from '../services/api';

const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const response = await api.get('/achievements');
        if (response.data.success) {
          setAchievements(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching achievements:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'Win':
        return <Trophy className="text-neon-orange" size={20} />;
      case 'Award':
        return <Award className="text-neon-purple" size={20} />;
      case 'Recognition':
        return <Star className="text-neon-cyan" size={20} />;
      default:
        return <Bookmark className="text-white" size={20} />;
    }
  };

  const borderClass = (type) => {
    switch (type) {
      case 'Win': return 'border-neon-orange';
      case 'Award': return 'border-neon-purple';
      case 'Recognition': return 'border-neon-cyan';
      default: return 'border-white/20';
    }
  };

  return (
    <div className="min-h-screen py-16 px-6 max-w-5xl mx-auto relative z-10">
      
      {/* HEADER */}
      <div className="text-center mb-20">
        <span className="font-bebas text-xl tracking-widest text-neon-orange uppercase">CREW HONOR</span>
        <h1 className="font-anton text-5xl md:text-7xl text-white tracking-wider uppercase mt-2">
          TROPHY <span className="text-neon-orange neon-glow-orange animate-pulse">TIMELINE</span>
        </h1>
        <div className="h-1 w-24 bg-neon-orange mx-auto rounded mt-3" />
        <p className="text-muted-text text-sm max-w-sm mx-auto mt-4 font-light leading-relaxed">
          The records of battles won, titles secured, and accolades gathered across national arenas.
        </p>
      </div>

      {/* TIMELINE LIST */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
        </div>
      ) : achievements.length > 0 ? (
        <div className="relative border-l border-white/5 pl-8 ml-4 sm:ml-20 space-y-12">
          {achievements.map((ach) => (
            <div key={ach._id} className="relative group">
              {/* TIMELINE NODE */}
              <div className={`absolute -left-[45px] top-1.5 w-8 h-8 rounded-full bg-[#050505] border-2 flex items-center justify-center transition-all duration-300 ${borderClass(ach.type)}`}>
                {getIcon(ach.type)}
              </div>

              {/* CARD DETAILS */}
              <div className="bg-bg-card border border-white/5 p-6 rounded-xl hover:border-white/15 transition-all duration-300 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                
                {/* TEXT DETAIL */}
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xxs font-semibold bg-white/5 border border-white/5 text-neon-cyan px-2.5 py-0.5 rounded">
                      {ach.type}
                    </span>
                    <span className="text-xxs text-gray-400 font-light flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(ach.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white uppercase group-hover:text-neon-orange transition-colors">
                    {ach.title}
                  </h3>
                  <p className="text-xs text-muted-text font-light leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {/* OPTIONAL ACHIEVEMENT IMAGE */}
                {ach.image && (
                  <div className="h-32 md:h-28 rounded-lg overflow-hidden border border-white/5 bg-black">
                    <img
                      src={ach.image}
                      alt={ach.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  </div>
                )}

              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-lg text-muted-text font-light">
          No achievements listed yet.
        </div>
      )}

    </div>
  );
};

export default Achievements;
