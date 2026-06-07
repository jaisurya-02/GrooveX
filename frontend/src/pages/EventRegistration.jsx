import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ShieldCheck, Info, HelpCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EventRegistration = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm();

  useEffect(() => {
    // If not logged in, redirect to login
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/events/${id}/register` } } });
      return;
    }

    // If user is a member/admin, they should not fill out the form
    if (user.role === 'member' || user.role === 'admin') {
      navigate(`/events/${id}`);
      return;
    }

    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        if (response.data.success) {
          setEvent(response.data.data);
          // Prepopulate name from Auth
          setValue('name', user.name);
        }
      } catch (err) {
        console.error('Error fetching event for registration:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, user, navigate, setValue]);

  const onSubmit = async (data) => {
    setSubmitLoading(true);
    setSubmitError(null);
    try {
      const response = await api.post('/registrations', {
        eventId: id,
        rollNumber: data.rollNumber,
        department: data.department,
        year: data.year,
        phoneNumber: data.phoneNumber,
        danceStyle: data.danceStyle,
        previousExperience: data.previousExperience
      });

      if (response.data.success) {
        alert('Registration submitted successfully!');
        navigate(`/events/${id}`);
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Registration failed. Please check inputs.');
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <h2 className="text-xl font-bold text-red-500">Event Not Found</h2>
        <Link to="/events" className="mt-4 text-neon-cyan underline">Back to Events</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16 px-6 max-w-xl mx-auto relative z-10">
      
      <div className="bg-bg-card border border-white/5 rounded-xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-orange to-neon-purple" />

        <div className="mb-6">
          <Link to={`/events/${id}`} className="text-xxs uppercase tracking-wider text-neon-cyan hover:underline">
            ← Cancel and Return
          </Link>
          
          <h1 className="font-anton text-3xl text-white tracking-wider uppercase mt-4">
            EVENT <span className="text-neon-orange neon-glow-orange">REGISTRATION</span>
          </h1>
          <p className="text-xs text-muted-text mt-1 truncate">
            Registering for: <span className="text-white font-semibold">{event.title}</span>
          </p>
        </div>

        {submitError && (
          <div className="mb-6 p-4 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-light">
            <span className="font-bold block">Submission Error:</span>
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-sm text-gray-300">
          
          {/* NAME (ReadOnly) */}
          <div className="space-y-1.5">
            <label className="text-xxs uppercase tracking-wider text-gray-400">FullName (linked from account)</label>
            <input
              type="text"
              readOnly
              {...register('name')}
              className="w-full bg-[#050505] border border-white/5 rounded px-3 py-2 text-sm text-gray-500 cursor-not-allowed outline-none"
            />
          </div>

          {/* ROLL NUMBER & PHONE */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Roll Number *</label>
              <input
                type="text"
                placeholder="e.g. 23CS012"
                {...register('rollNumber', { required: 'Roll Number is required' })}
                className={`w-full bg-[#050505] border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-orange transition-all ${
                  errors.rollNumber ? 'border-red-500/50' : 'border-white/10'
                }`}
              />
              {errors.rollNumber && <p className="text-xxs text-red-400 mt-1">{errors.rollNumber.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Phone Number *</label>
              <input
                type="tel"
                placeholder="10 digit mobile"
                {...register('phoneNumber', { 
                  required: 'Phone Number is required',
                  pattern: { value: /^[0-9]{10}$/, message: 'Must be a 10-digit number' }
                })}
                className={`w-full bg-[#050505] border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-orange transition-all ${
                  errors.phoneNumber ? 'border-red-500/50' : 'border-white/10'
                }`}
              />
              {errors.phoneNumber && <p className="text-xxs text-red-400 mt-1">{errors.phoneNumber.message}</p>}
            </div>
          </div>

          {/* DEPARTMENT & YEAR */}
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Department *</label>
              <select
                {...register('department', { required: 'Department is required' })}
                className={`w-full bg-[#050505] border rounded px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-neon-orange transition-all ${
                  errors.department ? 'border-red-500/50' : 'border-white/10'
                }`}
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
              {errors.department && <p className="text-xxs text-red-400 mt-1">{errors.department.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-gray-400">Academic Year *</label>
              <select
                {...register('year', { required: 'Academic Year is required' })}
                className={`w-full bg-[#050505] border rounded px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-neon-orange transition-all ${
                  errors.year ? 'border-red-500/50' : 'border-white/10'
                }`}
              >
                <option value="">Select Year</option>
                <option value="I">1st Year (I)</option>
                <option value="II">2nd Year (II)</option>
                <option value="III">3rd Year (III)</option>
                <option value="IV">4th Year (IV)</option>
              </select>
              {errors.year && <p className="text-xxs text-red-400 mt-1">{errors.year.message}</p>}
            </div>
          </div>

          {/* DANCE STYLE INTEREST */}
          <div className="space-y-1.5">
            <label className="text-xxs uppercase tracking-wider text-gray-400">Dance Style Speciality (optional)</label>
            <input
              type="text"
              placeholder="e.g. Hip-Hop, Contemporary, Classical, etc."
              {...register('danceStyle')}
              className={`w-full bg-[#050505] border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-orange transition-all border-white/10`}
            />
          </div>

          {/* PREVIOUS EXPERIENCE */}
          <div className="space-y-1.5">
            <label className="text-xxs uppercase tracking-wider text-gray-400">Prior Experience (optional)</label>
            <textarea
              rows="3"
              placeholder="Describe school performances, competitions, training background..."
              {...register('previousExperience')}
              className="w-full bg-[#050505] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-orange transition-all resize-none"
            />
          </div>

          {/* WARNING FOR AUDITIONS */}
          {event.eventType === 'Auditions' && (
            <div className="p-3 bg-neon-purple/10 border border-neon-purple/20 rounded flex gap-2 text-xxs leading-relaxed text-neon-cyan font-light">
              <Info size={14} className="shrink-0 mt-0.5" />
              <span>
                <strong>Important:</strong> If your audition is accepted by the admin board, your GrooveX user role will be automatically elevated to "Member" and you will gain full hub dashboard access.
              </span>
            </div>
          )}

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={submitLoading}
            className="w-full py-3 bg-neon-orange text-white font-bebas text-xl tracking-wider uppercase rounded shadow-lg hover:bg-transparent hover:text-neon-orange hover:neon-border-orange border border-neon-orange transition-all cursor-pointer flex justify-center items-center gap-2"
          >
            {submitLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck size={18} />
                Submit Registration
              </>
            )}
          </button>

        </form>
      </div>

    </div>
  );
};

export default EventRegistration;
