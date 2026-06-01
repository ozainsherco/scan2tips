import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSelector: React.FC = () => {
  const { i18n } = useTranslation();
  const current = i18n.language.startsWith('es') ? 'es' : 'en';
  return (
    <div className="lang-selector">
      <button className={`lang-btn ${current === 'en' ? 'active' : ''}`} onClick={() => i18n.changeLanguage('en')}>EN</button>
      <button className={`lang-btn ${current === 'es' ? 'active' : ''}`} onClick={() => i18n.changeLanguage('es')}>ES</button>
    </div>
  );
};
export default LanguageSelector;
