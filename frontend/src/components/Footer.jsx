import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Youtube, Flame } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative bg-[#050505] border-t border-white/5 pt-16 pb-8 px-6 overflow-hidden z-10">

      {/* Accent backlighting */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[50vw] h-[150px] bg-neon-purple/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

        {/* BRAND COLUMN */}
        <div className="space-y-4 md:col-span-2">
          <Link to="/" className="flex items-center space-x-2">
            <span className="font-bebas text-3xl tracking-widest text-white">
              GROOVE<span className="text-neon-orange neon-glow-orange">X</span>
            </span>
          </Link>
          <p className="text-muted-text text-sm max-w-sm font-light leading-relaxed">
            The official dance team of Sri Eshwar College of Engineering (SECE). Bringing rhythm, heat, and electric choreography to the main stage. Move. Perform. Inspire.
          </p>
          <div className="flex items-center space-x-4 pt-2">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-neon-orange hover:border-neon-orange transition-all duration-300"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-neon-orange hover:border-neon-orange transition-all duration-300"
            >
              <Youtube size={18} />
            </a>
            <a
              href="mailto:groovex@sece.ac.in"
              className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-neon-orange hover:border-neon-orange transition-all duration-300"
            >
              <Mail size={18} />
            </a>
          </div>
        </div>

        {/* QUICK LINKS */}
        <div className="space-y-4">
          <h4 className="font-bebas text-xl tracking-wider text-white">Quick Navigation</h4>
          <ul className="space-y-2 text-sm text-muted-text">
            <li>
              <Link to="/members" className="hover:text-neon-cyan transition-colors">Meet the Crew</Link>
            </li>
            <li>
              <Link to="/events" className="hover:text-neon-cyan transition-colors">Upcoming Showdowns</Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:text-neon-cyan transition-colors">Media Gallery</Link>
            </li>
            <li>
              <Link to="/achievements" className="hover:text-neon-cyan transition-colors">Trophy Timeline</Link>
            </li>
          </ul>
        </div>

        {/* CONTACT & PRACTICE */}
        <div className="space-y-4">
          <h4 className="font-bebas text-xl tracking-wider text-white">The Practice Hall</h4>
          <ul className="space-y-3 text-sm text-muted-text font-light">
            <li className="flex items-start gap-2.5">
              <MapPin size={18} className="text-neon-orange shrink-0 mt-0.5" />
              <span>1st Floor Auditorium, SECE</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={18} className="text-neon-orange shrink-0" />
              <span>groovex@sece.ac.in</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Flame size={18} className="text-neon-orange shrink-0" />
              <span>Daily Practice: 4:30 PM - 5:30 PM</span>
            </li>
          </ul>
        </div>

      </div>

      {/* SUB-FOOTER */}
      <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-text">
        <p>© {new Date().getFullYear()} GrooveX Dance Team. All rights reserved.</p>
        <p className="mt-2 sm:mt-0 font-light">
          Built for performers, by performers. ⚡
        </p>
      </div>

    </footer>
  );
};

export default Footer;
