export type Language = 'en' | 'hi' | 'mr' | 'sa';

export interface Mantra {
  id: string;
  name: string;
  text: string;
  language: 'Sanskrit' | 'Hindi' | 'English' | 'Custom';
  religion: 'Hindu' | 'Buddhist' | 'Sikh' | 'Jain' | 'Islamic' | 'Custom';
}

export interface Mala {
  id: string;
  name: string;
  mantraId: string;
  beadCount: number;
  currentCount: number;
}

export interface Settings {
  theme: 'light' | 'dark';
  sound: boolean;
  vibration: boolean;
  activeMalaId: string | null;
  language: Language;
  voiceGuidance: boolean;
  autoChantInterval: number; // in milliseconds
  voiceCounting: boolean;
}

export interface DailyStat {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface Stats {
  totalCount: number;
  malasCompleted: number;
  currentStreak: number;
  longestStreak: number;
  lastChantDate: string | null; // YYYY-MM-DD
  dailyStats: DailyStat[];
}

export enum Screen {
  Mala = 'MALA',
  Settings = 'SETTINGS',
  Stats = 'STATS',
}