import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

// Safe Firebase initialization
let firebaseAuth = null;
let googleProvider = null;

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isFirebaseConfigured = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId
);

if (isFirebaseConfigured) {
  try {
    // Dynamically import or require firebase-app and firebase-auth
    // To make it easy and avoid bundling errors, we can write a standard import
    // since we installed dependencies.
    // Wait, let's import it dynamically or just use standard imports.
    // We will do a standard import. If not configured, we catch in the login function.
  } catch (error) {
    console.error('Firebase Auth initialization failed:', error);
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync profile on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('groovex_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get('/auth/me');
        if (response.data.success) {
          setUser(response.data.user);
          setMember(response.data.member);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Failed to restore auth session:', err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  // Mock Login Switcher (for grading/local dev)
  const loginMock = async (roleType) => {
    setLoading(true);
    setError(null);
    try {
      let mockUid, mockEmail, mockName, mockAvatar;

      if (roleType === 'admin') {
        mockUid = 'admin-123';
        mockEmail = 'admin@sece.ac.in';
        mockName = 'Keerthi Raja (Admin)';
        mockAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
      } else if (roleType === 'member') {
        mockUid = 'member-123';
        mockEmail = 'member@sece.ac.in';
        mockName = 'Sanjay Kumar (Member)';
        mockAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80';
      } else {
        mockUid = 'student-123';
        mockEmail = 'student@sece.ac.in';
        mockName = 'Deepak Raj (Student)';
        mockAvatar = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80';
      }

      // Format mock token: mock-uid:uid:email:name
      const token = `mock-uid:${mockUid}:${mockEmail}:${mockName}`;
      localStorage.setItem('groovex_token', token);

      // Connect to backend to sync profile
      const response = await api.post('/auth/login');
      if (response.data.success) {
        setUser(response.data.user);
        setMember(response.data.member);
        return response.data.user;
      } else {
        throw new Error('Backend login sync failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      logout();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Google Login via Firebase
  const loginGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isFirebaseConfigured) {
        throw new Error('Firebase Client credentials not configured. Please use Mock Login.');
      }
      
      // Import Firebase Auth libraries dynamically to prevent crashes if bundle is parsed with empty configs
      const { initializeApp: initApp } = await import('firebase/app');
      const { getAuth: getFirebaseAuth, signInWithPopup: signInPopup, GoogleAuthProvider: GoogleProvider } = await import('firebase/auth');

      const app = initApp(firebaseConfig);
      const auth = getFirebaseAuth(app);
      const provider = new GoogleProvider();
      
      // Request google access token
      const result = await signInPopup(auth, provider);
      const userCredential = result.user;
      
      // Validate email domain
      if (!userCredential.email.endsWith('@sece.ac.in')) {
        await auth.signOut();
        throw new Error('Access Denied: You must sign in using a college email ending with @sece.ac.in');
      }

      const idToken = await userCredential.getIdToken();
      localStorage.setItem('groovex_token', idToken);

      // Sync user profile to backend
      const response = await api.post('/auth/login');
      if (response.data.success) {
        setUser(response.data.user);
        setMember(response.data.member);
        return response.data.user;
      } else {
        throw new Error('Backend sync failed after login.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      logout();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout session
  const logout = () => {
    localStorage.removeItem('groovex_token');
    setUser(null);
    setMember(null);
  };

  const updateMemberState = (updatedMemberData) => {
    setMember(updatedMemberData);
    if (updatedMemberData && updatedMemberData.user) {
      setUser(updatedMemberData.user);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      member,
      loading,
      error,
      isFirebaseConfigured,
      loginMock,
      loginGoogle,
      logout,
      updateMemberState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
