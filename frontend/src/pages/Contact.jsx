import React from 'react';
import { Mail, MapPin, Instagram, Users, Clock, Compass, Phone } from 'lucide-react';

const Contact = () => {
  return (
    <div className="min-h-screen py-16 px-6 max-w-6xl mx-auto relative z-10">
      
      {/* HEADER */}
      <div className="text-center mb-16">
        <span className="font-bebas text-xl tracking-widest text-neon-cyan uppercase">TALK TO US</span>
        <h1 className="font-anton text-5xl md:text-7xl text-white tracking-wider uppercase mt-2">
          GET IN <span className="text-neon-cyan neon-glow-cyan animate-pulse">TOUCH</span>
        </h1>
        <div className="h-1 w-24 bg-neon-cyan mx-auto rounded mt-3" />
        <p className="text-muted-text text-sm max-w-sm mx-auto mt-4 font-light leading-relaxed">
          Bookings, event partnerships, choreography requests, or audition inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-10">
        
        {/* LOGISTICS & INFO */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-6">
            <h3 className="font-bebas text-2xl text-white tracking-wide uppercase border-b border-white/5 pb-2">
              The Venue
            </h3>

            <div className="space-y-4 text-xs text-gray-300 font-light">
              <div className="flex gap-3">
                <MapPin className="text-neon-orange shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-xxs">Location</h4>
                  <p className="mt-1">Room 2, A-Block Basement, Sri Eshwar Campus</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock className="text-neon-orange shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-xxs">Practice Schedule</h4>
                  <p className="mt-1">Monday - Saturday</p>
                  <p>4:30 PM - 7:30 PM</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Compass className="text-neon-orange shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-xxs">Landmark</h4>
                  <p className="mt-1">Beside the main sports store room</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-bg-card border border-white/5 rounded-xl p-6 space-y-6">
            <h3 className="font-bebas text-2xl text-white tracking-wide uppercase border-b border-white/5 pb-2">
              Coordinators
            </h3>

            <div className="space-y-4 text-xs text-gray-300 font-light">
              <div className="flex gap-3">
                <Users className="text-neon-purple shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase text-xxs">President</h4>
                  <p className="mt-1">Keerthi Raja</p>
                  <p className="text-gray-400">admin@sece.ac.in</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Users className="text-neon-purple shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="font-semibold text-white uppercase text-xxs">Vice President</h4>
                  <p className="mt-1">Sanjay Kumar</p>
                  <p className="text-gray-400">member@sece.ac.in</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* EMAIL & SOCIALS FORM */}
        <div className="lg:col-span-2">
          <form className="bg-bg-card border border-white/5 rounded-xl p-8 space-y-5 relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-cyan" />
            
            <h3 className="font-bebas text-3xl tracking-wide text-white uppercase">Send a message</h3>
            <p className="text-xs text-muted-text font-light">
              Submit your enquiry here. Our team leadership will reach out within 24 hours.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xxs uppercase tracking-wider text-gray-400">Name</label>
                <input 
                  type="text" 
                  className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan placeholder:text-gray-700"
                  placeholder="Your Name"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xxs uppercase tracking-wider text-gray-400">Email Address</label>
                <input 
                  type="email" 
                  className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan placeholder:text-gray-700"
                  placeholder="student@sece.ac.in"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Subject</label>
              <input 
                type="text" 
                className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan placeholder:text-gray-700"
                placeholder="Auditions, Performance Booking, etc."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Message</label>
              <textarea 
                rows="5"
                className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan resize-none placeholder:text-gray-700"
                placeholder="Detailed message..."
              />
            </div>

            <button
              type="button"
              onClick={() => alert('Query submitted. (Mock action)')}
              className="w-full py-3 bg-neon-cyan text-black hover:bg-transparent hover:text-neon-cyan border border-neon-cyan font-bebas text-xl tracking-wider uppercase rounded shadow-lg transition-all"
            >
              Submit Message
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};

export default Contact;
