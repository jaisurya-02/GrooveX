import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, Award, Sparkles } from 'lucide-react';
import api from '../services/api';

const Members = () => {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [department, setDepartment] = useState('');
  const [style, setStyle] = useState('');
  const [loading, setLoading] = useState(true);

  // Constants for filters
  const years = ['I', 'II', 'III', 'IV'];
  const departments = ['CSE', 'ECE', 'EEE', 'AIDS', 'AIML', 'MECH', 'CCE', 'CSBS', 'IT'];
  const danceStyles = ['Hip-Hop', 'Contemporary', 'Popping', 'Locking', 'Urban Choreography', 'Bboying'];

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.append('search', search);
      if (year) query.append('year', year);
      if (department) query.append('department', department);
      if (style) query.append('style', style);

      const response = await api.get(`/members?${query.toString()}`);
      if (response.data.success) {
        setMembers(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching members:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [search, year, department, style]);

  return (
    <div className="min-h-screen py-16 px-6 max-w-7xl mx-auto relative z-10">
      
      {/* HEADER */}
      <div className="text-center mb-16">
        <span className="font-bebas text-xl tracking-widest text-neon-cyan uppercase">THE FAM</span>
        <h1 className="font-anton text-5xl md:text-7xl text-white tracking-wider uppercase mt-2">
          MEET THE <span className="text-neon-cyan neon-glow-cyan animate-pulse">CREW</span>
        </h1>
        <div className="h-1 w-24 bg-neon-cyan mx-auto rounded mt-3" />
        <p className="text-muted-text text-sm max-w-md mx-auto mt-4 font-light leading-relaxed">
          The choreographers, isolation specialists, floor workers, and groove directors of Sri Eshwar college crew.
        </p>
      </div>

      {/* FILTER CONTROLS */}
      <div className="bg-bg-card border border-white/5 rounded-lg p-6 mb-12 space-y-6">
        <div className="flex items-center gap-2 text-white font-bebas text-lg tracking-wider">
          <SlidersHorizontal size={18} className="text-neon-orange" />
          Filter Roster
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* SEARCH */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#050505] border border-white/10 rounded px-4 py-2.5 pl-10 text-sm text-white focus:outline-none focus:border-neon-orange transition-all placeholder:text-gray-600"
            />
            <Search className="absolute left-3.5 top-3 text-gray-600" size={16} />
          </div>

          {/* YEAR */}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-neon-orange transition-all"
          >
            <option value="">All Academic Years</option>
            {years.map(y => (
              <option key={y} value={y}>Year {y}</option>
            ))}
          </select>

          {/* DEPARTMENT */}
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-neon-orange transition-all"
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          {/* DANCE STYLE */}
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-neon-orange transition-all"
          >
            <option value="">All Dance Styles</option>
            {danceStyles.map(ds => (
              <option key={ds} value={ds}>{ds}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ROSTER GRID */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
        </div>
      ) : members.length > 0 ? (
        <div className={`grid grid-cols-1 gap-8 justify-center ${
          members.length === 1 ? 'md:grid-cols-1 max-w-sm mx-auto' :
          members.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' : 'sm:grid-cols-2 md:grid-cols-3'
        }`}>
          {members.map((member) => (
            <div
              key={member._id}
              className="bg-bg-card border border-white/5 rounded-lg overflow-hidden group hover:border-neon-cyan/40 transition-all duration-300"
            >
              {/* IMAGE PORTRAIT */}
              <div className="h-[300px] overflow-hidden relative">
                <img
                  src={member.profileImage || member.user?.avatar || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80'}
                  alt={member.user?.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* FLOATING CHIPS */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <span className="bg-[#050505]/80 backdrop-blur-sm border border-neon-cyan/30 text-neon-cyan font-bebas text-xs px-2.5 py-0.5 rounded">
                    Dept: {member.department}
                  </span>
                  <span className="bg-[#050505]/80 backdrop-blur-sm border border-neon-purple/30 text-neon-purple font-bebas text-xs px-2.5 py-0.5 rounded">
                    Year: {member.year}
                  </span>
                </div>

                {/* SHOW PERFORMANCES */}
                <div className="absolute bottom-4 right-4 bg-[#050505]/85 backdrop-blur-sm border border-white/10 rounded px-3 py-1 flex items-center gap-1.5 text-xs text-white">
                  <Sparkles size={12} className="text-neon-orange" />
                  <span>{member.performanceCount} stages</span>
                </div>
              </div>

              {/* DETAILS CARD */}
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-neon-cyan transition-colors truncate">
                    {member.user?.name || 'Active Dancer'}
                  </h3>
                  <p className="text-xs text-muted-text font-light mt-0.5">Joined crew: {member.joinedYear}</p>
                </div>

                {/* STYLES ROW */}
                <div className="flex flex-wrap gap-1.5">
                  {member.danceStyles.map((style, idx) => (
                    <span
                      key={idx}
                      className="text-xxs font-semibold bg-white/5 border border-white/5 px-2 py-0.5 rounded text-gray-300"
                    >
                      {style}
                    </span>
                  ))}
                </div>

                {/* KEY ACHIEVEMENT */}
                {member.achievements && member.achievements.length > 0 && (
                  <div className="pt-3 border-t border-white/5 flex items-start gap-2 text-xs text-muted-text font-light">
                    <Award size={14} className="text-neon-orange shrink-0 mt-0.5" />
                    <span className="italic line-clamp-1">{member.achievements[0]}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-lg text-muted-text font-light">
          No crew members matching the filter options were found. Try modifying filters!
        </div>
      )}
    </div>
  );
};

export default Members;
