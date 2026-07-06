import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [scanCount, setScanCount] = useState(0);

  // Load user from AsyncStorage on mount
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await authService.getUser();
      setCurrentUser(user);
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    const result = await authService.createUser(userData);
    if (result.success) {
      const user = await authService.getUser();
      setCurrentUser(user);
    }
    return result;
  };

  const login = async (email, password) => {
    const result = await authService.login(email, password);
    if (result.success) {
      const user = await authService.getUser();
      setCurrentUser(user);
    }
    return result;
  };

  const logout = async () => {
    const result = await authService.logout();
    if (result.success) {
      setCurrentUser(null);
    }
    return result;
  };

  const updateProfile = async (updates) => {
    const result = await authService.updateUserProfile(updates);
    if (result.success) {
      const user = await authService.getUser();
      setCurrentUser(user);
    }
    return result;
  };

  const updateProfilePicture = async (uri) => {
    const result = await authService.updateProfilePicture(uri);
    if (result.success) {
      const user = await authService.getUser();
      setCurrentUser(user);
    }
    return result;
  };

  const addReport = (report) => {
    const newReport = {
      ...report,
      id: Date.now().toString(),
      date: new Date().toISOString()
    };
    setReports(prev => [newReport, ...prev]);
    return newReport;
  };

  const deleteReport = (reportId) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
  };

  const incrementScanCount = async () => {
    setScanCount(prev => prev + 1);
  };

  const getStats = () => {
    const diseasesFound = reports.map(r => r.disease).filter((v, i, a) => a.indexOf(v) === i);
    return {
      totalScans: scanCount,
      diseasesFound: diseasesFound
    };
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      isLoading,
      reports,
      addReport,
      deleteReport,
      incrementScanCount,
      getStats,
      register,
      login,
      logout,
      updateProfile,
      updateProfilePicture,
    }}>
      {children}
    </AppContext.Provider>
  );
};
