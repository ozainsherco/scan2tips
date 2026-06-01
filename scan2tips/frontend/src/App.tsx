import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import HomeScreen from './screens/HomeScreen';
import TipFlowScreen from './screens/TipFlowScreen';
import AdminScreen from './screens/AdminScreen';
import WorkerScreen from './screens/WorkerScreen';
import LoginScreen from './screens/LoginScreen';
import ThemeToggle from './components/ThemeToggle';
import LanguageSelector from './components/LanguageSelector';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  company_id?: string;
  token: string;
}

interface AppContextType {
  user: User | null;
  setUser: (u: User | null) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  company: any;
  setCompany: (c: any) => void;
}

export const AppContext = createContext<AppContextType>({
  user: null,
  setUser: () => {},
  theme: 'dark',
  toggleTheme: () => {},
  company: null,
  setCompany: () => {},
});

export const useApp = () => useContext(AppContext);

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -20, scale: 0.98 },
};

const pageTransition = {
  type: 'spring',
  stiffness: 260,
  damping: 25,
};

export const AnimatedPage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={pageTransition}
    style={{ minHeight: '100vh' }}
  >
    {children}
  </motion.div>
);

const AppContent: React.FC = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AnimatedPage><HomeScreen /></AnimatedPage>} />
        <Route path="/tip/:workerId" element={<AnimatedPage><TipFlowScreen /></AnimatedPage>} />
        <Route path="/admin/*" element={<AnimatedPage><AdminScreen /></AnimatedPage>} />
        <Route path="/worker" element={<AnimatedPage><WorkerScreen /></AnimatedPage>} />
        <Route path="/login" element={<AnimatedPage><LoginScreen /></AnimatedPage>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [company, setCompany] = useState<any>(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    const saved = localStorage.getItem('scan2tips_user');
    if (saved) setUser(JSON.parse(saved));
    const savedTheme = localStorage.getItem('scan2tips_theme') as 'dark' | 'light';
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light' : '';
    localStorage.setItem('scan2tips_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <AppContext.Provider value={{ user, setUser, theme, toggleTheme, company, setCompany }}>
      <div className="app-container">
        <div className="glow-top" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </div>
      </div>
    </AppContext.Provider>
  );
};

export default App;
