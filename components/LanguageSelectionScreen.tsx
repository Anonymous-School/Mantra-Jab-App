import React from 'react';
import { useAppContext } from '../contexts/LanguageContext';
import { LANGUAGES } from '../constants';
import type { Language } from '../types';

interface LanguageSelectionScreenProps {
  onLanguageSelected: () => void;
}

export const LanguageSelectionScreen: React.FC<LanguageSelectionScreenProps> = ({ onLanguageSelected }) => {
  const { setLanguage, t } = useAppContext();

  const handleSelect = (langCode: Language) => {
    setLanguage(langCode);
    onLanguageSelected();
  };

  return (
    <div className="bg-light-bg dark:bg-dark-bg min-h-screen h-screen font-sans flex flex-col justify-center items-center p-4 transition-colors duration-300">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-light-accent dark:text-dark-accent mb-2 font-devanagari">
          {t('app_title')}
        </h1>
        <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-8">
          {t('select_language')}
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleSelect(lang.code)}
            className="p-6 rounded-lg bg-light-secondary dark:bg-dark-secondary hover:bg-light-primary/50 dark:hover:bg-dark-primary/50 transition-all duration-200 transform hover:scale-105"
          >
            <span className={`text-2xl font-bold text-light-text dark:text-dark-text ${['hi', 'mr', 'sa'].includes(lang.code) ? 'font-devanagari' : ''}`}>
              {lang.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};