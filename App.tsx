import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Header } from './components/Header';
import { MalaScreen } from './components/MalaScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { StatsScreen } from './components/StatsScreen';
import { Screen } from './types';
import { LanguageSelectionScreen } from './components/LanguageSelectionScreen';
import { useAppContext } from './contexts/LanguageContext';

function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useLocalStorage('mantra-first-launch', true);
  const [screen, setScreen] = useState<Screen>(Screen.Mala);
  const { settings, language, t } = useAppContext();
  const [isScreenVisible, setIsScreenVisible] = useState(true);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(settings.theme === 'dark' ? 'light' : 'dark');
    root.classList.add(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    const body = window.document.body;
    body.classList.remove('font-sans', 'font-devanagari');
    if (['hi', 'mr', 'sa'].includes(language)) {
        body.classList.add('font-devanagari');
    } else {
        body.classList.add('font-sans');
    }
  }, [language]);
  
  useEffect(() => {
    const baseTitle = t('app_title');
    let screenTitle = '';
    switch(screen) {
        case Screen.Stats:
            screenTitle = t('stats_title');
            break;
        case Screen.Settings:
            screenTitle = t('settings_title');
            break;
        case Screen.Mala:
        default:
            document.title = baseTitle;
            return;
    }
    document.title = `${screenTitle} | ${baseTitle}`;
  }, [screen, t, language]);

  const changeScreen = (newScreen: Screen) => {
    if (screen !== newScreen) {
        setIsScreenVisible(false);
        setTimeout(() => {
            setScreen(newScreen);
            setIsScreenVisible(true);
        }, 150);
    }
  }

  if (isFirstLaunch) {
    return <LanguageSelectionScreen onLanguageSelected={() => setIsFirstLaunch(false)} />;
  }

  const renderScreen = () => {
    switch (screen) {
      case Screen.Settings:
        return <SettingsScreen />;
      case Screen.Stats:
        return <StatsScreen />;
      case Screen.Mala:
      default:
        return <MalaScreen />;
    }
  };

  return (
    <div className="bg-light-bg dark:bg-dark-bg min-h-screen flex flex-col transition-colors duration-300">
      <main className={`flex-grow pb-20 transition-opacity duration-150 ${isScreenVisible ? 'opacity-100' : 'opacity-0'}`}>
        {renderScreen()}
      </main>
      <Header currentScreen={screen} setCurrentScreen={changeScreen} />
    </div>
  );
}

export default App;