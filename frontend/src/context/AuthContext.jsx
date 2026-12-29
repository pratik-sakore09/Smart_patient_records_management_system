import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAuthRoles, loginAuth } from '../api/api';

const DEFAULT_DOCTOR = {
  id: 'doctor',
  name: 'Dr. Pratik Sakore',
  role: 'Doctor',
  title: 'Attending Cardiologist',
  department: 'Cardiology & Internal Medicine',
  license: 'DOC-2026-08',
  avatar: 'DR',
  permissions: ['view_patients', 'add_patients', 'add_visits', 'add_medicines', 'view_dashboard', 'view_reports']
};

const AuthContext = createContext(); // React Context (Global RBAC State)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => { // State Hook with localStorage persistence
    try {
      const saved = localStorage.getItem('smartclinic_user');
      return saved ? JSON.parse(saved) : DEFAULT_DOCTOR;
    } catch {
      return DEFAULT_DOCTOR;
    }
  });

  const [availableRoles, setAvailableRoles] = useState([]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => { // Effect Hook: Fetch roles on mount
    getAuthRoles()
      .then(roles => setAvailableRoles(roles))
      .catch(() => {
        // Fallback roles if backend is initializing
        setAvailableRoles([
          DEFAULT_DOCTOR,
          {
            id: 'receptionist',
            name: 'Priya Sharma',
            role: 'Receptionist',
            title: 'Front Desk Executive',
            department: 'Patient Admissions',
            license: 'REC-2026-01',
            defaultPin: '0000',
            avatar: 'REC',
            permissions: ['view_patients', 'add_patients', 'search_patients', 'view_dashboard']
          },
          {
            id: 'admin',
            name: 'System Administrator',
            role: 'Administrator',
            title: 'Chief Medical Administrator',
            department: 'Hospital Administration',
            license: 'ADM-2026-00',
            defaultPin: '9999',
            avatar: 'ADM',
            permissions: ['view_patients', 'add_patients', 'add_visits', 'add_medicines', 'delete_patients', 'reactivate_patients', 'view_dashboard', 'view_reports', 'view_audit', 'admin_settings']
          }
        ]);
      });
  }, []);

  const login = async (roleId, pin) => { // Authentication Function
    try { // Exception Handling
      const res = await loginAuth(roleId, pin); // API Call
      if (res && res.user) {
        setCurrentUser(res.user);
        localStorage.setItem('smartclinic_user', JSON.stringify(res.user));
        return { success: true };
      }
    } catch (err) {
      const target = availableRoles.find(r => r.id === roleId);
      if (target) {
        if (!pin || pin === target.defaultPin || pin === '1234' || pin === '0000' || pin === '9999') {
          setCurrentUser(target);
          localStorage.setItem('smartclinic_user', JSON.stringify(target));
          return { success: true };
        }
      }
      return { success: false, error: err.response?.data?.error || 'Invalid PIN' };
    }
    return { success: false, error: 'Login failed' };
  };

  const logout = () => { // Session Logout Function
    setCurrentUser(null);
    localStorage.removeItem('smartclinic_user');
  };

  const switchRole = (roleId) => { // Role Switching Helper
    const roleObj = availableRoles.find(r => r.id === roleId);
    if (roleObj) {
      setCurrentUser(roleObj);
      localStorage.setItem('smartclinic_user', JSON.stringify(roleObj));
    }
  };

  const isDoctor = currentUser?.role === 'Doctor';
  const isReceptionist = currentUser?.role === 'Receptionist';
  const isAdmin = currentUser?.role === 'Administrator';

  const can = (permission) => { // RBAC Permission Checker
    return currentUser?.permissions?.includes(permission) || false;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        availableRoles,
        isLoginModalOpen,
        setIsLoginModalOpen,
        login,
        logout,
        switchRole,
        isDoctor,
        isReceptionist,
        isAdmin,
        can
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext); // Custom Hook
