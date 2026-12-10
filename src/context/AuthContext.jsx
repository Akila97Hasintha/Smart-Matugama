import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const DEMO_USERS = {
  citizen: {
    id: 'user-kasun-perera',
    name: 'Kasun Perera',
    nameSi: 'කසුන් පෙරේරා',
    phone: '077 123 4567',
    email: 'kasun.perera@example.lk',
    role: 'citizen',
    gnDivision: '792',
    village: 'Mathugama Town',
    road: 'Hospital Road',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
  },
  officer: {
    id: 'officer-nimal',
    name: 'Dr. Nimal Jayawardena (PHI)',
    nameSi: 'වෛද්‍ය නිමල් ජයවර්ධන (ම.සෞ.ප.)',
    phone: '071 456 7890',
    email: 'nimal.jayawardena@ps.gov.lk',
    role: 'officer',
    department: 'dept-health',
    title: 'Senior Public Health & Verification Officer',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
  },
  chairman: {
    id: 'chairman-matugama',
    name: 'Hon. Chairman - Matugama PS',
    nameSi: 'ගරු සභාපතිතුමා - මතුගම ප්‍රා.ස.',
    phone: '034 224 7220',
    email: 'chairman@matugama.ps.gov.lk',
    role: 'chairman',
    title: 'Executive Chairman, Matugama Pradeshiya Sabha',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smart_mathugama_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEMO_USERS.citizen;
      }
    }
    // Default logged in as demo citizen Kasun Perera (matching the user's mockup image)
    return DEMO_USERS.citizen;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('smart_mathugama_auth', JSON.stringify(user));
    } else {
      localStorage.removeItem('smart_mathugama_auth');
    }
  }, [user]);

  const login = (role = 'citizen', customDetails = {}) => {
    if (role === 'officer') {
      setUser({ ...DEMO_USERS.officer, ...customDetails });
    } else if (role === 'chairman') {
      setUser({ ...DEMO_USERS.chairman, ...customDetails });
    } else {
      setUser({ ...DEMO_USERS.citizen, ...customDetails });
    }
  };

  const registerCitizen = (citizenData) => {
    const newUser = {
      id: `user-${Date.now()}`,
      name: citizenData.fullName || 'Citizen User',
      nameSi: citizenData.fullName || 'පුරවැසියා',
      phone: citizenData.mobileNumber || '077 000 0000',
      email: citizenData.email || '',
      role: 'citizen',
      gnDivision: citizenData.gnDivision || '792',
      village: citizenData.village || '',
      road: citizenData.road || '',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    };
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    setUser(null);
  };

  const switchRole = (role) => {
    if (role === 'officer') {
      setUser(DEMO_USERS.officer);
    } else if (role === 'chairman') {
      setUser(DEMO_USERS.chairman);
    } else if (role === 'citizen') {
      setUser(DEMO_USERS.citizen);
    } else {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, registerCitizen, logout, switchRole, DEMO_USERS }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
