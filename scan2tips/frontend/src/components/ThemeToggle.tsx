import React from 'react';
import { useApp } from '../App';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useApp();
  return (
    <button className="theme-toggle" onClick={toggleTheme} style={{
      background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '50%',
      width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', fontSize: 18, transition: 'all 0.3s', color: 'var(--text)'
    }}>
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
};
export default ThemeToggle;
