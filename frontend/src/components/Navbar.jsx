import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogIn, LogOut, LayoutDashboard, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const publicLinks = [
    { name: 'Home', path: '/' },
    { name: 'Crew', path: '/members' },
    { name: 'Events', path: '/events' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Achievements', path: '/achievements' },
    { name: 'Contact', path: '/contact' }
  ];

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* LOGO */}
        <Link to="/" className="flex items-center space-x-2" onClick={handleLinkClick}>
          <span className="font-bebas text-3xl tracking-widest text-white hover:text-neon-orange transition-colors">
            GROOVE<span className="text-neon-orange neon-glow-orange">X</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden lg:flex items-center space-x-8">
          {publicLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium tracking-wide uppercase transition-all duration-200 hover:text-neon-cyan ${
                isActive(link.path) 
                  ? 'text-neon-orange font-bold neon-glow-orange' 
                  : 'text-muted-text'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* DESKTOP AUTH / DASHBOARD ACTIONS */}
        <div className="hidden lg:flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-4">
              
              {/* MEMBER DASHBOARD BUTTON */}
              {(user.role === 'member' || user.role === 'admin') && (
                <Link
                  to="/member-dashboard"
                  className={`flex items-center gap-2 px-4 py-2 rounded-md font-bebas text-base tracking-wider uppercase transition-all border ${
                    isActive('/member-dashboard')
                      ? 'bg-neon-purple/20 border-neon-purple text-white neon-border-purple'
                      : 'bg-transparent border-white/10 text-gray-300 hover:border-neon-purple/50'
                  }`}
                >
                  <LayoutDashboard size={16} className="text-neon-purple" />
                  Hub
                </Link>
              )}

              {/* ADMIN DASHBOARD BUTTON */}
              {user.role === 'admin' && (
                <Link
                  to="/admin-dashboard"
                  className={`flex items-center gap-2 px-4 py-2 rounded-md font-bebas text-base tracking-wider uppercase transition-all border ${
                    isActive('/admin-dashboard')
                      ? 'bg-neon-orange/20 border-neon-orange text-white neon-border-orange'
                      : 'bg-transparent border-white/10 text-gray-300 hover:border-neon-orange/50'
                  }`}
                >
                  <LayoutDashboard size={16} className="text-neon-orange" />
                  Admin
                </Link>
              )}

              {/* USER PROFILE INFO */}
              <div className="flex items-center space-x-3 bg-white/5 border border-white/5 rounded-full pl-3 pr-4 py-1.5">
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                  alt={user.name}
                  className="w-6 h-6 rounded-full border border-white/20"
                />
                <span className="text-xs font-semibold text-white/90 truncate max-w-[120px]">{user.name.split(' ')[0]}</span>
              </div>

              {/* LOGOUT */}
              <button
                onClick={logout}
                className="text-gray-400 hover:text-red-500 transition-colors p-2"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 bg-gradient-to-r from-neon-orange to-neon-purple hover:from-neon-orange hover:to-neon-orange text-white font-bebas text-lg tracking-wider uppercase px-6 py-2 rounded-md shadow-lg transition-all duration-300"
            >
              <LogIn size={18} />
              Login
            </Link>
          )}
        </div>

        {/* MOBILE HAMBURGER BUTTON */}
        <button
          className="lg:hidden text-white hover:text-neon-orange transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed top-[73px] left-0 w-full h-[calc(100vh-73px)] bg-bg-stage/95 backdrop-blur-lg z-40 px-6 py-8 flex flex-col justify-between border-t border-white/5 animate-fade-in">
          
          {/* MOBILE NAV LINKS */}
          <div className="flex flex-col space-y-6">
            {publicLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={handleLinkClick}
                className={`text-2xl font-bebas tracking-widest uppercase transition-all ${
                  isActive(link.path) 
                    ? 'text-neon-orange neon-glow-orange' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            {user && (
              <>
                <hr className="border-white/5 my-2" />
                
                {(user.role === 'member' || user.role === 'admin') && (
                  <Link
                    to="/member-dashboard"
                    onClick={handleLinkClick}
                    className="text-xl font-bebas text-neon-purple tracking-wider uppercase flex items-center gap-2"
                  >
                    <LayoutDashboard size={20} />
                    Member Hub
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link
                    to="/admin-dashboard"
                    onClick={handleLinkClick}
                    className="text-xl font-bebas text-neon-orange tracking-wider uppercase flex items-center gap-2"
                  >
                    <LayoutDashboard size={20} />
                    Admin Control Panel
                  </Link>
                )}
              </>
            )}
          </div>

          {/* MOBILE PROFILE & LOGOUT */}
          <div className="border-t border-white/5 pt-6">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                    alt={user.name}
                    className="w-10 h-10 rounded-full border border-neon-orange/40"
                  />
                  <div>
                    <h4 className="text-white font-semibold text-sm leading-tight">{user.name}</h4>
                    <span className="text-xs text-muted-text capitalize">{user.role}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    handleLinkClick();
                  }}
                  className="flex items-center gap-1 text-red-400 hover:text-red-500 font-bebas text-lg uppercase px-4 py-2 border border-red-500/20 rounded-md bg-red-500/5"
                >
                  <LogOut size={16} />
                  Exit
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={handleLinkClick}
                className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-neon-orange to-neon-purple text-white font-bebas text-xl tracking-wider uppercase py-3 rounded-md shadow-md"
              >
                <LogIn size={20} />
                Sign In
              </Link>
            )}
          </div>

        </div>
      )}
    </nav>
  );
};

export default Navbar;
