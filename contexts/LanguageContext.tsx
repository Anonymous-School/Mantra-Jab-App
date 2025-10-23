import React, { createContext, useContext, useMemo, useCallback, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { translations } from '../lib/translations';
import type { Language, Settings, Mantra, Mala, Stats, DailyStat } from '../types';
import { DEFAULT_SETTINGS, DEFAULT_MALAS, DEFAULT_STATS, PRELOADED_MANTRAS, DEFAULT_MANTRA_ID } from '../constants';

type PermissionStatus = 'prompt' | 'granted' | 'denied';

type AppContextType = {
  // State
  settings: Settings;
  mantras: Mantra[];
  malas: Mala[];
  stats: Stats;
  allMantras: Mantra[];
  activeMala: Mala | undefined;
  activeMantra: Mantra | undefined;
  permissionStatus: PermissionStatus;

  // Setters & Updaters
  updateSettings: (newSettings: Partial<Settings>) => void;
  setLanguage: (lang: Language) => void;
  requestMicrophonePermission: () => Promise<boolean>;
  
  addMala: (mala: Omit<Mala, 'id' | 'currentCount'>) => void;
  deleteMala: (malaId: string) => void;
  updateMala: (malaId: string, updates: Partial<Mala>) => void;

  addMantra: (mantra: Omit<Mantra, 'id'>) => void;
  editMantra: (mantraId: string, updates: Partial<Omit<Mantra, 'id'>>) => void;
  deleteMantra: (mantraId: string) => void;
  
  updateStats: (count: number) => void;
  resetAllData: () => void;

  // Translation
  language: Language;
  t: (key: keyof typeof translations.en) => string;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useLocalStorage<Settings>('mantra-settings', DEFAULT_SETTINGS);
  const [mantras, setMantras] = useLocalStorage<Mantra[]>('mantra-custom-mantras', []);
  const [malas, setMalas] = useLocalStorage<Mala[]>('mantra-malas', DEFAULT_MALAS);
  const [stats, setStats] = useLocalStorage<Stats>('mantra-stats', DEFAULT_STATS);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('prompt');
  
  // Check initial permission status
  useEffect(() => {
    if ('permissions' in navigator) {
        navigator.permissions.query({ name: 'microphone' as PermissionName }).then((status) => {
            setPermissionStatus(status.state);
            status.onchange = () => setPermissionStatus(status.state);
        });
    }
  }, []);

  // --- DERIVED STATE ---
  const allMantras = useMemo(() => [...PRELOADED_MANTRAS, ...mantras], [mantras]);
  const activeMala = useMemo(() => malas.find(m => m.id === settings.activeMalaId), [malas, settings.activeMalaId]);
  const activeMantra = useMemo(() => allMantras.find(m => m.id === (activeMala?.mantraId || DEFAULT_MANTRA_ID)), [allMantras, activeMala]);
  
  // --- PERMISSIONS ---
  const requestMicrophonePermission = useCallback(async (): Promise<boolean> => {
    if (!('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices)) {
        return false;
    }
    try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setPermissionStatus('granted');
        return true;
    } catch (err) {
        if (err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
             setPermissionStatus('denied');
        }
        return false;
    }
  }, []);
  
  // --- SETTINGS ---
  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, [setSettings]);
  
  const setLanguage = useCallback((lang: Language) => {
    updateSettings({ language: lang });
  }, [updateSettings]);
  
  // --- MALAS ---
  const addMala = useCallback((mala: Omit<Mala, 'id' | 'currentCount'>) => {
    const newMala: Mala = { ...mala, id: `mala-${Date.now()}`, currentCount: 0 };
    setMalas(prev => [...prev, newMala]);
  }, [setMalas]);

  const deleteMala = useCallback((malaId: string) => {
    const remainingMalas = malas.filter(m => m.id !== malaId);
    setMalas(remainingMalas);
    if(settings.activeMalaId === malaId) {
        updateSettings({ activeMalaId: remainingMalas[0]?.id || null });
    }
  }, [malas, settings.activeMalaId, setMalas, updateSettings]);
  
  const updateMala = useCallback((malaId: string, updates: Partial<Mala>) => {
    setMalas(prev => prev.map(m => m.id === malaId ? { ...m, ...updates } : m));
  }, [setMalas]);

  // --- MANTRAS ---
  const addMantra = useCallback((mantra: Omit<Mantra, 'id'>) => {
      const newMantra: Mantra = { ...mantra, id: `mantra-custom-${Date.now()}` };
      setMantras(prev => [...prev, newMantra]);
  }, [setMantras]);

  const editMantra = useCallback((mantraId: string, updates: Partial<Omit<Mantra, 'id'>>) => {
      setMantras(prev => prev.map(m => m.id === mantraId ? { ...m, ...updates } : m));
  }, [setMantras]);

  const deleteMantra = useCallback((mantraId: string) => {
      // Before deleting mantra, reassign any malas using it to a default mantra
      const updatedMalas = malas.map(mala => {
          if (mala.mantraId === mantraId) {
              return { ...mala, mantraId: DEFAULT_MANTRA_ID };
          }
          return mala;
      });
      setMalas(updatedMalas);
      setMantras(prev => prev.filter(m => m.id !== mantraId));
  }, [malas, setMalas, setMantras]);

  // --- STATS ---
  const getTodayDateString = useCallback(() => new Date().toISOString().split('T')[0], []);

  const updateStats = useCallback((count: number) => {
    setStats(prevStats => {
      const todayStr = getTodayDateString();
      const newTotalCount = prevStats.totalCount + count;

      const todayStatIndex = prevStats.dailyStats.findIndex(d => d.date === todayStr);
      let newDailyStats: DailyStat[];
      if (todayStatIndex > -1) {
          newDailyStats = [...prevStats.dailyStats];
          const currentCount = newDailyStats[todayStatIndex].count;
          newDailyStats[todayStatIndex] = { ...newDailyStats[todayStatIndex], count: Math.max(0, currentCount + count) };
      } else {
          newDailyStats = [...prevStats.dailyStats, { date: todayStr, count }];
      }

      let newCurrentStreak = prevStats.currentStreak;
      let newLongestStreak = prevStats.longestStreak;
      const lastChantDate = prevStats.lastChantDate;

      if (lastChantDate !== todayStr && count > 0) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          newCurrentStreak = lastChantDate === yesterdayStr ? newCurrentStreak + 1 : 1;
      }
      if(newCurrentStreak === 0 && count > 0) newCurrentStreak = 1;
      if (newCurrentStreak > newLongestStreak) newLongestStreak = newCurrentStreak;

      let newMalasCompleted = prevStats.malasCompleted;
      if (activeMala && count > 0) {
          const prevCount = activeMala.currentCount;
          const newCount = prevCount + count;
          if (activeMala.beadCount > 0 && Math.floor(newCount / activeMala.beadCount) > Math.floor(prevCount / activeMala.beadCount)) {
              newMalasCompleted += (Math.floor(newCount / activeMala.beadCount) - Math.floor(prevCount / activeMala.beadCount));
          }
      }
      
      return {
        ...prevStats,
        totalCount: Math.max(0, newTotalCount),
        dailyStats: newDailyStats.filter(d => d.count > 0),
        lastChantDate: count > 0 ? todayStr : lastChantDate,
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        malasCompleted: newMalasCompleted
      };
    });
  }, [setStats, getTodayDateString, activeMala]);

  // --- DANGER ZONE ---
  const resetAllData = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setMantras([]);
    setMalas(DEFAULT_MALAS);
    setStats(DEFAULT_STATS);
    setPermissionStatus('prompt');
  }, [setSettings, setMantras, setMalas, setStats]);

  // --- TRANSLATION ---
  const t = useCallback((key: keyof typeof translations.en): string => {
    const langKey = settings.language || 'en';
    return translations[langKey][key] || translations.en[key];
  }, [settings.language]);

  const value = useMemo(() => ({
    settings, mantras, malas, stats, allMantras, activeMala, activeMantra, permissionStatus,
    updateSettings, setLanguage, requestMicrophonePermission, addMala, deleteMala, updateMala,
    addMantra, editMantra, deleteMantra,
    updateStats, resetAllData,
    language: settings.language, t
  }), [
    settings, mantras, malas, stats, allMantras, activeMala, activeMantra, permissionStatus,
    updateSettings, setLanguage, requestMicrophonePermission, addMala, deleteMala, updateMala,
    addMantra, editMantra, deleteMantra,
    updateStats, resetAllData, t
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};