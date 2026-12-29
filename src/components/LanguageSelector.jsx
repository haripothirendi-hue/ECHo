import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function LanguageSelector({ compact = false, onAfterChange }) {
  const { language, setLanguage, languages, t } = useLanguage();

  const handleSelect = (langId) => {
    if (langId === language) return;
    setLanguage(langId);
    onAfterChange?.(langId);
  };

  return (
    <div
      className={`global-lang-selector${compact ? ' compact' : ''}`}
      role="group"
      aria-label={t('app.languageSelectorLabel')}
    >
      <Globe size={13} className="global-lang-icon" aria-hidden="true" />
      {languages.map((lang) => (
        <button
          key={lang.id}
          type="button"
          className={`global-lang-btn${language === lang.id ? ' active' : ''}`}
          onClick={() => handleSelect(lang.id)}
          aria-pressed={language === lang.id}
          title={lang.label}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
