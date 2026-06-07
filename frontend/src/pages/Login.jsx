import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, KeyRound, ShieldAlert, Sparkles, User, UserCheck, Shield } from 'lucide-react';

const Login = () => {
  const { loginGoogle, loginMock, error: authError, isFirebaseConfigured } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get redirect target (defaults to homepage)
  const from = location.state?.from?.pathname || '/';

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to authenticate via Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleMockLogin = async (role) => {
    setLoading(true);
    setError(null);
    try {
      await loginMock(role);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to sync mock profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] flex items-center justify-center px-6 py-12 relative">
      
      {/* Accent backlights */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-neon-orange/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-neon-purple/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md bg-bg-card border border-white/5 rounded-xl p-8 relative overflow-hidden shadow-2xl">
        {/* Glow Top border */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-orange via-neon-purple to-neon-cyan" />

        <div className="text-center mb-8">
          <h2 className="font-bebas text-5xl tracking-widest text-white mb-2">
            STAGE <span className="text-neon-orange neon-glow-orange">ACCESS</span>
          </h2>
          <p className="text-xs text-muted-text font-light tracking-wide">
            AUTHENTICATE WITH COLLEGE PORTAL TO ENTER THE HUB
          </p>
        </div>

        {/* ERROR BOX */}
        {(error || authError) && (
          <div className="mb-6 p-4 rounded bg-red-500/10 border border-red-500/25 flex items-start gap-3 text-red-400 text-sm">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Authentication Blocked</p>
              <p className="font-light text-xs mt-0.5">{error || authError}</p>
            </div>
          </div>
        )}

        {/* GOOGLE SIGN IN */}
        <div className="space-y-4">
          {isFirebaseConfigured ? (
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white text-black hover:bg-gray-100 font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-3 transition-all cursor-pointer shadow-lg"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Sign In with Google
            </button>
          ) : (
            <div className="p-4 rounded-md border border-neon-cyan/20 bg-neon-cyan/5 text-center text-xs text-neon-cyan/95 font-light leading-relaxed">
              Google Auth credentials not set. Using developer mock sign-in mode for testing.
            </div>
          )}

          {/* DEVELOPER QUICK LOGIN BYPASS */}
          <div className="mt-8 pt-6 border-t border-white/5">
            <div className="flex items-center justify-center gap-2 mb-4 text-xs font-semibold text-neon-purple tracking-widest uppercase">
              <KeyRound size={12} />
              Quick Sandbox Logins
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {/* STUDENT BUTTON */}
              <button
                onClick={() => handleMockLogin('student')}
                disabled={loading}
                className="w-full flex items-center justify-between px-4 py-3 rounded border border-white/10 bg-white/[0.02] text-gray-300 hover:text-white hover:bg-neon-cyan/10 hover:border-neon-cyan transition-all"
              >
                <div className="flex items-center gap-3 text-left">
                  <User size={18} className="text-neon-cyan" />
                  <div>
                    <h4 className="text-sm font-semibold">Student Account</h4>
                    <p className="text-xxs text-gray-400 font-light mt-0.5">student@sece.ac.in</p>
                  </div>
                </div>
                <span className="text-xxs bg-neon-cyan/20 text-neon-cyan font-bold px-2 py-0.5 rounded">Visitor</span>
              </button>

              {/* MEMBER BUTTON */}
              <button
                onClick={() => handleMockLogin('member')}
                disabled={loading}
                className="w-full flex items-center justify-between px-4 py-3 rounded border border-white/10 bg-white/[0.02] text-gray-300 hover:text-white hover:bg-neon-purple/10 hover:border-neon-purple transition-all"
              >
                <div className="flex items-center gap-3 text-left">
                  <UserCheck size={18} className="text-neon-purple" />
                  <div>
                    <h4 className="text-sm font-semibold">Crew Member</h4>
                    <p className="text-xxs text-gray-400 font-light mt-0.5">member@sece.ac.in</p>
                  </div>
                </div>
                <span className="text-xxs bg-neon-purple/20 text-neon-purple font-bold px-2 py-0.5 rounded">Member</span>
              </button>

              {/* ADMIN BUTTON */}
              <button
                onClick={() => handleMockLogin('admin')}
                disabled={loading}
                className="w-full flex items-center justify-between px-4 py-3 rounded border border-white/10 bg-white/[0.02] text-gray-300 hover:text-white hover:bg-neon-orange/10 hover:border-neon-orange transition-all"
              >
                <div className="flex items-center gap-3 text-left">
                  <Shield size={18} className="text-neon-orange" />
                  <div>
                    <h4 className="text-sm font-semibold">Team President</h4>
                    <p className="text-xxs text-gray-400 font-light mt-0.5">admin@sece.ac.in</p>
                  </div>
                </div>
                <span className="text-xxs bg-neon-orange/20 text-neon-orange font-bold px-2 py-0.5 rounded">Admin</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-muted-text text-xxs leading-relaxed font-light">
          Access is limited to students of SECE. Email domain validation is enforced: <span className="text-white">@sece.ac.in</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
