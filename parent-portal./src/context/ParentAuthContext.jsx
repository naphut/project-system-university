import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api, setAuthToken, removeAuthToken } from '../api/apiClient';

const ParentAuthContext = createContext();

export const ParentAuthProvider = ({ children }) => {
  const [parent, setParent] = useState(() => {
    try {
      const token = localStorage.getItem('access_token');
      const s = localStorage.getItem('parent_auth_session');
      return (token && s) ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  });

  const [loading] = useState(false);

  // Check token on mount
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const me = await api.getMe();
        if (!me) throw new Error('Unauthenticated');
        const roleStr = (me.role?.name || me.role || '').toLowerCase();
        if (!roleStr.includes('parent') && !roleStr.includes('guardian') && me.role_id !== 'ROL-08') {
          throw new Error('Unauthorized role for Parent Portal');
        }
        const profile = await api.getProfile();
        if (profile && profile.id) {
          setParent(prev => ({
            ...(prev || {}),
            ...profile,
            id: profile.id,
            name: profile.name || prev?.name,
            primaryContact: profile.primary_contact || prev?.primaryContact,
            email: profile.email || prev?.email,
            phone: profile.phone || prev?.phone,
            relation: profile.relation || prev?.relation
          }));
        }
      } catch (err) {
        removeAuthToken();
        localStorage.removeItem('parent_auth_session');
        setParent(null);
      }
    };

    if (localStorage.getItem('access_token')) {
      verifyToken();
    } else {
      setParent(null);
    }
  }, []);

  const login = async (identifier, password) => {
    if (!identifier || !password) {
      toast.error('Please provide parent email / guardian ID and password');
      return { success: false, message: 'Missing credentials' };
    }

    try {
      // 1. Authenticate with real FastAPI Backend
      const res = await api.login(identifier, password);
      if (res && res.access_token) {
        const roleStr = (res.role || '').toLowerCase();
        if (!roleStr.includes('parent') && !roleStr.includes('guardian') && res.role_id !== 'ROL-08') {
          removeAuthToken();
          localStorage.removeItem('parent_auth_session');
          setParent(null);
          const errMsg = `Access Denied: Role '${res.role}' is not authorized for Parent Portal.`;
          toast.error(errMsg);
          return { success: false, message: errMsg };
        }

        setAuthToken(res.access_token);
        let profile = null;
        try {
          profile = await api.getProfile();
        } catch (_) {}

        const session = {
          ...(profile || {}),
          id: profile?.id || res.user_id,
          name: profile?.name || res.display_name || "Parent / Guardian",
          email: profile?.email || res.email,
          loginTime: new Date().toISOString()
        };
        setParent(session);
        localStorage.setItem('parent_auth_session', JSON.stringify(session));
        toast.success(`Welcome back, ${session.name}!`);
        return { success: true, user: session };
      }
    } catch (err) {
      removeAuthToken();
      localStorage.removeItem('parent_auth_session');
      setParent(null);
      const errMsg = err?.response?.data?.detail || err?.message || 'Invalid credentials.';
      toast.error(errMsg);
      return { success: false, message: errMsg };
    }

    toast.error('Invalid parent credentials.');
    return { success: false, message: 'Invalid credentials' };
  };

  const logout = () => {
    removeAuthToken();
    setParent(null);
    localStorage.removeItem('parent_auth_session');
    localStorage.removeItem('parent_children_data');
    localStorage.removeItem('parent_active_child');
    localStorage.removeItem('parent_notifications');
    toast.success('Signed out from Parent & Guardian Portal');
  };

  return (
    <ParentAuthContext.Provider
      value={{
        parent,
        isAuthenticated: Boolean(parent),
        loading,
        login,
        logout
      }}
    >
      {children}
    </ParentAuthContext.Provider>
  );
};

export const useParentAuth = () => {
  const context = useContext(ParentAuthContext);
  if (!context) {
    throw new Error('useParentAuth must be used within a ParentAuthProvider');
  }
  return context;
};

export default ParentAuthContext;
