import React from 'react';
import { BeadIcon, SettingsIcon, StatsIcon } from './icons';
import { Screen } from '../types';
import { useAppContext } from '../contexts/LanguageContext';

interface HeaderProps {
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
}

const NavButton: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ariaLabel: string;
  isCenter?: boolean;
}> = ({ active, onClick, children, ariaLabel, isCenter }) => (
  <button
    aria-label={ariaLabel}
    onClick={onClick}
    className={`relative flex items-center justify-center rounded-full transition-all duration-300 ease-in-out
    ${ isCenter ? 'w-16 h-16 -translate-y-4' : 'w-12 h-12'}
    ${ active
        ? `transform ${isCenter ? 'scale-110' : 'scale-100'} bg-light-accent text-white dark:bg-dark-accent dark:text-dark-bg shadow-lg shadow-light-accent/50 dark:shadow-dark-accent/50`
        : 'text-light-text/60 dark:text-dark-text/60 hover:bg-light-secondary dark:hover:bg-dark-secondary'
    }`}
  >
    {children}
  </button>
);

export const Header: React.FC<HeaderProps> = ({ currentScreen, setCurrentScreen }) => {
  const { t } = useAppContext();
  return (
    <header className="fixed bottom-0 left-0 right-0 z-50 bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-lg border-t border-light-secondary/50 dark:border-dark-secondary/50 shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)] dark:shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.2)]">
      <nav className="max-w-md mx-auto p-2 flex justify-around items-center">
        <NavButton
          active={currentScreen === Screen.Stats}
          onClick={() => setCurrentScreen(Screen.Stats)}
          ariaLabel={t('nav_stats')}
        >
          <StatsIcon className="w-6 h-6" />
        </NavButton>
        <NavButton
          active={currentScreen === Screen.Mala}
          onClick={() => setCurrentScreen(Screen.Mala)}
          ariaLabel={t('nav_mala')}
          isCenter
        >
          <BeadIcon className="w-8 h-8" />
        </NavButton>
        <NavButton
          active={currentScreen === Screen.Settings}
          onClick={() => setCurrentScreen(Screen.Settings)}
          ariaLabel={t('nav_settings')}
        >
          <SettingsIcon className="w-6 h-6" />
        </NavButton>
      </nav>
    </header>
  );
};