import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ResetIcon, UndoIcon, PlayIcon, PauseIcon, SpeakerIcon, MicrophoneIcon } from './icons';
import { useAppContext } from '../contexts/LanguageContext';
import { PermissionPrompt } from './PermissionPrompt';

// Helper for string similarity
const getSimilarity = (s1: string, s2: string) => {
    const cleanS1 = s1.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").trim();
    const cleanS2 = s2.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").trim();
    if (!cleanS1 || !cleanS2) return 0;
    
    const mantraWords = new Set(cleanS2.split(/\s+/));
    const spokenWords = cleanS1.split(/\s+/);
    let matches = 0;
    spokenWords.forEach(word => {
        if (mantraWords.has(word)) {
            matches++;
        }
    });
    return matches / mantraWords.size;
};

export const MalaScreen: React.FC = () => {
    const { t, settings, activeMala, activeMantra, updateMala, updateStats, permissionStatus, requestMicrophonePermission } = useAppContext();
    const [isAutoChanting, setIsAutoChanting] = useState(false);
    const [beadScale, setBeadScale] = useState(1);
    const [isListening, setIsListening] = useState(false);
    const [listeningStatus, setListeningStatus] = useState('');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);

    const intervalRef = useRef<number | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const isMalaCompleteRef = useRef(false);
    const recognitionRef = useRef<any>(null); // Using `any` for SpeechRecognition
    const transcriptRef = useRef('');
    const isListeningRef = useRef(isListening); // Ref to track listening state for onend handler

    useEffect(() => {
        isListeningRef.current = isListening;
    }, [isListening]);

    const speak = useCallback((text: string) => {
        if (!settings.voiceGuidance || !('speechSynthesis' in window)) return;
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        speechSynthesis.speak(utterance);
    }, [settings.voiceGuidance]);

    const playSound = useCallback(() => {
        if (!audioContextRef.current) {
            try {
                const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
                if(AudioContext) audioContextRef.current = new AudioContext(); else return;
            } catch (e) { return; }
        }
        const audioContext = audioContextRef.current;
        if (audioContext.state === 'suspended') audioContext.resume();

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.2);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    }, []);

    const handleCount = useCallback(() => {
        if (!activeMala) return;
        
        const newCount = activeMala.currentCount + 1;
        isMalaCompleteRef.current = activeMala.beadCount > 0 && newCount % activeMala.beadCount === 0;

        updateMala(activeMala.id, { currentCount: newCount });
        updateStats(1);

        if (settings.vibration && 'vibrate' in navigator) navigator.vibrate(isMalaCompleteRef.current ? [100, 50, 100] : 50);
        if (settings.sound) playSound();

        setBeadScale(1.05);
        setTimeout(() => setBeadScale(1), 150);
        
    }, [activeMala, settings, updateMala, updateStats, playSound]);
    
    useEffect(() => {
        if(isMalaCompleteRef.current && activeMantra) {
            speak(activeMantra.text);
            isMalaCompleteRef.current = false;
        }
    }, [activeMala?.currentCount, activeMantra, speak]);

    // --- Speech Recognition Logic ---
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Speech Recognition not supported in this browser.");
            return;
        }
        recognitionRef.current = new SpeechRecognition();
        const recognition = recognitionRef.current;
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = settings.language;
        
        recognition.onresult = (event: any) => {
            const last = event.results.length - 1;
            const transcript = event.results[last][0].transcript;
            transcriptRef.current += transcript + ' ';
            
            if (activeMantra) {
                const similarity = getSimilarity(transcriptRef.current, activeMantra.text);
                if (similarity >= 0.7) { // 70% match threshold
                    handleCount();
                    transcriptRef.current = ''; // Reset after successful count
                }
            }
        };

        recognition.onerror = (event: any) => {
            if (event.error !== 'aborted') { // 'aborted' is a normal event on manual stop
                console.error('Speech recognition error', event.error);
            }
        };
        
        recognition.onsoundstart = () => setIsSpeaking(true);
        recognition.onsoundend = () => setIsSpeaking(false);
        recognition.onspeechstart = () => setIsSpeaking(true);
        recognition.onspeechend = () => setIsSpeaking(false);
        
        recognition.onend = () => {
             setIsSpeaking(false);
             if (isListeningRef.current) {
                try { recognition.start(); } catch(e) { console.error("Could not restart recognition:", e) }
            }
        };

        return () => recognition.abort();
    }, [settings.language, activeMantra, handleCount]);

    useEffect(() => {
        if (!settings.voiceCounting || !recognitionRef.current || permissionStatus !== 'granted') {
            setIsListening(false);
            return;
        };
        if (isListening) {
            try {
                transcriptRef.current = '';
                recognitionRef.current.start();
                setListeningStatus(t('listening_status'));
            } catch(e) {
                console.error("Could not start recognition:", e);
                setIsListening(false);
            }
        } else {
            recognitionRef.current.stop();
            setListeningStatus('');
        }
    }, [isListening, settings.voiceCounting, permissionStatus, t]);


    const handleUndo = () => {
        if (!activeMala || activeMala.currentCount === 0) return;
        updateMala(activeMala.id, { currentCount: activeMala.currentCount - 1 });
        updateStats(-1);
    };

    const toggleAutoChant = () => setIsAutoChanting(prev => !prev);
    
    const toggleListening = async () => {
        if (permissionStatus === 'denied') {
            setShowPermissionPrompt(true);
            return;
        }
        if (permissionStatus === 'prompt') {
            const granted = await requestMicrophonePermission();
            if (granted) setIsListening(prev => !prev);
        } else if (permissionStatus === 'granted') {
             setIsListening(prev => !prev);
        }
    };
    
    const handleSpeakMantra = () => {
        if (activeMantra) speak(activeMantra.text);
    };

    useEffect(() => {
        if (isAutoChanting) {
            intervalRef.current = window.setInterval(handleCount, settings.autoChantInterval);
        } else if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isAutoChanting, settings.autoChantInterval, handleCount]);
    
    if (!activeMala || !activeMantra) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-light-text dark:text-dark-text p-4">
                <h2 className="text-xl font-semibold">{t('no_mala_selected')}</h2>
                <p className="mt-2 opacity-80">{t('go_to_settings_to_select')}</p>
            </div>
        );
    }
    
    const malaProgress = activeMala.beadCount > 0 ? (activeMala.currentCount % activeMala.beadCount) / activeMala.beadCount * 100 : 0;

    return (
        <div className="h-full flex flex-col justify-between text-light-text dark:text-dark-text relative isolate">
            {showPermissionPrompt && <PermissionPrompt onClose={() => setShowPermissionPrompt(false)} />}
            <div className="absolute inset-0 z-[-1] bg-light-secondary/20 dark:bg-dark-secondary/20 [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_70%)]"></div>

            <header className="text-center p-4 pt-8 relative">
                <h1 className="text-2xl font-bold text-light-accent dark:text-dark-accent">{activeMala.name}</h1>
                <p className="text-sm mt-2 opacity-80 max-w-md mx-auto">{activeMantra.text}</p>
                {settings.voiceGuidance && (
                    <button onClick={handleSpeakMantra} aria-label={t('speak_mantra')} className="absolute top-8 right-4 p-2 text-light-text/60 dark:text-dark-text/60 hover:text-light-accent dark:hover:text-dark-accent transition-colors">
                        <SpeakerIcon className="w-6 h-6" />
                    </button>
                )}
            </header>

            <main className="flex-grow flex flex-col items-center justify-center relative">
                <div 
                    className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center cursor-pointer group focus:outline-none focus:ring-4 focus:ring-light-accent/50 dark:focus:ring-dark-accent/50 rounded-full"
                    onClick={handleCount}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCount() }}
                    aria-label="Increment bead count"
                    role="button"
                    tabIndex={0}
                >
                    <svg className="absolute w-full h-full" viewBox="0 0 100 100">
                       <circle className="text-light-secondary dark:text-dark-secondary" strokeWidth="4" cx="50" cy="50" r="48" fill="transparent" />
                       <circle
                           className="text-light-accent dark:text-dark-accent"
                           strokeWidth="4" strokeLinecap="round" cx="50" cy="50" r="48" fill="transparent"
                           strokeDasharray={2 * Math.PI * 48}
                           strokeDashoffset={2 * Math.PI * 48 * (1 - malaProgress/100)}
                           transform="rotate(-90 50 50)"
                           style={{ transition: 'stroke-dashoffset 0.3s ease-in-out' }}
                        />
                    </svg>
                    <div
                        className="w-60 h-60 sm:w-64 sm:h-64 rounded-full bg-light-bg dark:bg-dark-secondary shadow-xl flex flex-col items-center justify-center transform transition-transform duration-150 animate-pulse-glow"
                        style={{ transform: `scale(${beadScale})` }}
                    >
                        <span className="text-6xl sm:text-7xl font-bold text-light-accent dark:text-dark-accent">
                            {activeMala.beadCount > 0 ? activeMala.currentCount % activeMala.beadCount : activeMala.currentCount}
                        </span>
                        {activeMala.beadCount > 0 && <span className="text-lg opacity-60">/ {activeMala.beadCount}</span>}
                    </div>
                </div>
                <div className="absolute -bottom-4 text-center">
                    <div className="flex items-center gap-6 bg-light-bg/50 dark:bg-dark-bg/50 backdrop-blur-sm px-4 py-2 rounded-full shadow-inner">
                        {activeMala.beadCount > 0 && (
                            <p className="text-lg font-semibold">
                                {t('round')}: <span className="font-bold text-light-accent dark:text-dark-accent">{Math.floor(activeMala.currentCount / activeMala.beadCount)}</span>
                            </p>
                        )}
                        <p className="text-lg font-semibold">{t('total')}: <span className="font-bold text-light-accent dark:text-dark-accent">{activeMala.currentCount}</span></p>
                    </div>
                </div>
            </main>

            <div className="text-center h-6 text-sm text-light-text/70 dark:text-dark-text/70">
                {isListening ? listeningStatus : (settings.voiceCounting && t('tap_to_listen'))}
                {!settings.voiceCounting && <span className="opacity-50">{t('voice_prompt')}</span>}
            </div>
            <footer className="grid grid-cols-3 gap-4 items-center p-4 pb-8">
                 <button onClick={handleUndo} className="p-4 rounded-full text-light-text/70 dark:text-dark-text/70 hover:bg-light-secondary dark:hover:bg-dark-secondary transition justify-self-center">
                    <UndoIcon className="w-7 h-7" />
                </button>
                <button onClick={toggleAutoChant} className="p-4 rounded-full bg-light-accent dark:bg-dark-accent text-white dark:text-dark-bg text-center justify-self-center shadow-lg shadow-light-accent/40 dark:shadow-dark-accent/40">
                    {isAutoChanting ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
                </button>
                 <button onClick={toggleListening} disabled={!settings.voiceCounting} className={`p-4 rounded-full transition justify-self-center ${!settings.voiceCounting ? 'opacity-30 cursor-not-allowed' : isListening ? 'bg-red-500 text-white' : 'text-light-text/70 dark:text-dark-text/70 hover:bg-light-secondary dark:hover:bg-dark-secondary'}`}>
                    <MicrophoneIcon className={`w-7 h-7 transition-transform duration-100 ${isSpeaking ? 'scale-125' : 'scale-100'}`} />
                </button>
            </footer>
        </div>
    );
};