import type { Mantra, Mala, Settings, Stats, Language } from './types';

export const LANGUAGES: { code: Language; name: string }[] = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'mr', name: 'मराठी' },
    { code: 'sa', name: 'संस्कृतम्' },
];

export const PRELOADED_MANTRAS: Mantra[] = [
  { id: 'mantra-1', name: 'Gayatri Mantra', text: 'Om Bhur Bhuvah Swaha, Tat Savitur Varenyam, Bhargo Devasya Dhimahi, Dhiyo Yo Nah Prachodayat', language: 'Sanskrit', religion: 'Hindu' },
  { id: 'mantra-2', name: 'Maha Mrityunjaya Mantra', text: 'Om Tryambakam Yajamahe Sugandhim Pushtivardhanam, Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat', language: 'Sanskrit', religion: 'Hindu' },
  { id: 'mantra-3', name: 'Om Mani Padme Hum', text: 'Om Mani Padme Hum', language: 'Sanskrit', religion: 'Buddhist' },
  { id: 'mantra-4', name: 'Waheguru', text: 'Waheguru', language: 'Hindi', religion: 'Sikh' },
  { id: 'mantra-5', name: 'Navkar Mantra', text: 'Namo Arihantanam, Namo Siddhanam, Namo Ayariyanam, Namo Uvajjhayanam, Namo Loe Savva-sahunam', language: 'Sanskrit', religion: 'Jain' },
  { id: 'mantra-6', name: 'Subhanallah', text: 'Subhanallah', language: 'Custom', religion: 'Islamic' },
];

export const DEFAULT_MALA_ID = 'mala-default-1';
export const DEFAULT_MANTRA_ID = 'mantra-1';

export const DEFAULT_MALAS: Mala[] = [
    { id: DEFAULT_MALA_ID, name: 'My First Mala', mantraId: DEFAULT_MANTRA_ID, beadCount: 108, currentCount: 0 },
];

export const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  sound: true,
  vibration: true,
  activeMalaId: DEFAULT_MALA_ID,
  language: 'hi', // Default language is Hindi
  voiceGuidance: false,
  autoChantInterval: 3000,
  voiceCounting: false,
};

export const DEFAULT_STATS: Stats = {
    totalCount: 0,
    malasCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastChantDate: null,
    dailyStats: [],
};