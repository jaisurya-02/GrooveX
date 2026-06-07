import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout elements
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ParticleBackground from './components/ParticleBackground';
import Spotlight from './components/Spotlight';

// Public pages
import Home from './pages/Home';
import Members from './pages/Members';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import EventRegistration from './pages/EventRegistration';
import Gallery from './pages/Gallery';
import Achievements from './pages/Achievements';
import Contact from './pages/Contact';
import Login from './pages/Login';

// Protected pages
import MemberDashboard from './pages/MemberDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Helper to scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function AppContent() {
  return (
    <Router>
      <ScrollToTop />
      <div className="relative min-h-screen bg-bg-stage text-white flex flex-col justify-between selection:bg-neon-orange selection:text-white">
        
        {/* Background Decorative layers */}
        <ParticleBackground />
        <Spotlight />
        
        {/* Main Navigation Header */}
        <Navbar />

        {/* Page Content viewport */}
        <main className="flex-grow relative z-10">
          <Routes>
            {/* Public Showcase Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/members" element={<Members />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />

            {/* Student/Member Protected Registration Route */}
            <Route
              path="/events/:id/register"
              element={
                <ProtectedRoute allowedRoles={['student', 'member', 'admin']}>
                  <EventRegistration />
                </ProtectedRoute>
              }
            />

            {/* Protected Member Hub */}
            <Route
              path="/member-dashboard"
              element={
                <ProtectedRoute allowedRoles={['member', 'admin']}>
                  <MemberDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Control Room */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Fallback route */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>

        {/* Global footer */}
        <Footer />
        
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
