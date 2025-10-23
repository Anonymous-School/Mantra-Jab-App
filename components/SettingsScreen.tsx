import React, { useState } from 'react';
import type { Language, Mantra } from '../types';
import { SunIcon, MoonIcon, PlusIcon, TrashIcon, PaintBrushIcon, ListIcon, PencilIcon, CheckIcon, WarningIcon } from './icons';
import { LANGUAGES } from '../constants';
import { useAppContext } from '../contexts/LanguageContext';
import { PermissionPrompt } from './PermissionPrompt';

const SettingsCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, children, className }) => (
    <div className={`bg-light-secondary/40 dark:bg-dark-secondary/40 p-4 rounded-2xl ${className}`}>
        <div className="flex items-center mb-4">
            <div className="w-8 h-8 mr-3 text-light-accent dark:text-dark-accent">{icon}</div>
            <h2 className="text-xl font-semibold">{title}</h2>
        </div>
        <div className="space-y-3">{children}</div>
    </div>
);

const SettingsToggle: React.FC<{ label: string; enabled: boolean; onToggle: () => void; children?: React.ReactNode }> = ({ label, enabled, onToggle, children }) => (
    <div className="flex items-center justify-between p-3 bg-light-bg dark:bg-dark-bg rounded-lg">
        <span className="font-medium">{label}</span>
        <button onClick={onToggle} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-light-accent dark:bg-dark-accent' : 'bg-gray-300 dark:bg-slate-600'}`}>
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`}/>
            {children && <span className="absolute inset-0 flex items-center justify-between w-full h-full px-1.5">{children}</span>}
        </button>
    </div>
);

const StyledInput = "w-full p-2.5 rounded-lg bg-light-secondary dark:bg-dark-secondary border-2 border-transparent focus:ring-2 focus:ring-light-accent focus:outline-none placeholder:text-light-text/50 dark:placeholder:text-dark-text/50 transition";
const StyledSelect = StyledInput + " appearance-none";
const StyledButton = "w-full flex items-center justify-center p-2.5 rounded-lg bg-light-accent dark:bg-dark-accent text-white dark:text-dark-bg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50";

const CustomMantraItem: React.FC<{ mantra: Mantra }> = ({ mantra }) => {
    const { editMantra, deleteMantra, t } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(mantra.name);
    const [text, setText] = useState(mantra.text);

    const handleSave = () => {
        if(name.trim() && text.trim()){
            editMantra(mantra.id, { name, text });
            setIsEditing(false);
        }
    };
    
    return isEditing ? (
        <div className="p-3 bg-light-bg/50 dark:bg-dark-bg/50 rounded-lg space-y-2">
            <input type="text" value={name} onChange={e => setName(e.target.value)} className={StyledInput} />
            <textarea value={text} onChange={e => setText(e.target.value)} className={StyledInput} rows={2} />
            <button onClick={handleSave} className={`${StyledButton} mt-2 text-sm`}> <CheckIcon className="w-4 h-4 mr-2"/> {t('save')}</button>
        </div>
    ) : (
        <div className="p-3 bg-light-bg dark:bg-dark-bg rounded-lg flex items-center justify-between">
            <div>
                <p className="font-semibold">{mantra.name}</p>
                <p className="text-xs opacity-70 truncate max-w-[150px] sm:max-w-xs">{mantra.text}</p>
            </div>
            <div className="flex items-center space-x-1">
                <button onClick={() => setIsEditing(true)} className="p-2 rounded-full text-light-text/70 dark:text-dark-text/70 hover:bg-light-secondary dark:hover:bg-dark-secondary"> <PencilIcon className="w-5 h-5" /></button>
                <button onClick={() => deleteMantra(mantra.id)} className="p-2 rounded-full text-red-500 hover:bg-red-500/10"> <TrashIcon className="w-5 h-5" /></button>
            </div>
        </div>
    );
};

export const SettingsScreen: React.FC = () => {
    const { settings, updateSettings, setLanguage, malas, mantras, addMala, deleteMala, addMantra, allMantras, resetAllData, t, permissionStatus, requestMicrophonePermission } = useAppContext();
    
    const [newMalaName, setNewMalaName] = useState('');
    const [newMalaBeads, setNewMalaBeads] = useState(108);
    const [selectedMantraId, setSelectedMantraId] = useState(allMantras[0]?.id || '');
    const [customMantraName, setCustomMantraName] = useState('');
    const [customMantraText, setCustomMantraText] = useState('');
    const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);

    const handleAddMala = () => {
        if (newMalaName.trim() && selectedMantraId) {
            addMala({ name: newMalaName, mantraId: selectedMantraId, beadCount: newMalaBeads });
            setNewMalaName('');
        }
    };

    const handleAddCustomMantra = () => {
        if(customMantraName.trim() && customMantraText.trim()){
            addMantra({ name: customMantraName, text: customMantraText, language: 'Custom', religion: 'Custom' });
            setCustomMantraName('');
            setCustomMantraText('');
        }
    }
    
    const handleVoiceCountingToggle = async () => {
        if (!settings.voiceCounting) { // If turning it on
            if (permissionStatus === 'denied') {
                setShowPermissionPrompt(true);
                return;
            }
            if (permissionStatus === 'prompt') {
                const granted = await requestMicrophonePermission();
                if (granted) {
                    updateSettings({ voiceCounting: true });
                }
            } else {
                 updateSettings({ voiceCounting: true });
            }
        } else { // If turning it off
             updateSettings({ voiceCounting: false });
        }
    };

    const handleReset = () => {
        if(window.confirm(t('confirm_reset'))) {
            resetAllData();
        }
    }

    return (
        <div className="h-full p-4 pb-28 overflow-y-auto text-light-text dark:text-dark-text">
            {showPermissionPrompt && <PermissionPrompt onClose={() => setShowPermissionPrompt(false)} />}
            <h1 className="text-3xl font-bold mb-8 text-center">{t('settings_title')}</h1>
            <div className="space-y-6 max-w-md mx-auto">

                <SettingsCard title={t('appearance_feedback')} icon={<PaintBrushIcon />}>
                    <SettingsToggle label={t('theme')} enabled={settings.theme === 'dark'} onToggle={() => updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })}>
                        <MoonIcon className="w-3 h-3 text-dark-accent" /><SunIcon className="w-3 h-3 text-light-accent" />
                    </SettingsToggle>
                    <SettingsToggle label={t('sound')} enabled={settings.sound} onToggle={() => updateSettings({ sound: !settings.sound })} />
                    <SettingsToggle label={t('vibration')} enabled={settings.vibration} onToggle={() => updateSettings({ vibration: !settings.vibration })} />
                    <SettingsToggle label={t('voice_guidance')} enabled={settings.voiceGuidance} onToggle={() => updateSettings({ voiceGuidance: !settings.voiceGuidance })} />
                    <SettingsToggle label={t('voice_counting')} enabled={settings.voiceCounting} onToggle={handleVoiceCountingToggle} />
                    <div className="flex items-center justify-between p-3 bg-light-bg dark:bg-dark-bg rounded-lg">
                        <label htmlFor="language-select" className="font-medium">{t('language')}</label>
                        <select id="language-select" value={settings.language} onChange={e => setLanguage(e.target.value as Language)} className={`${StyledSelect} w-auto max-w-[50%]`}>
                            {LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                        </select>
                    </div>
                     <div className="p-3 bg-light-bg dark:bg-dark-bg rounded-lg space-y-2">
                        <label htmlFor="chant-speed" className="font-medium flex justify-between"><span>{t('auto_chant_speed')}</span> <span>{(settings.autoChantInterval/1000).toFixed(1)} {t('seconds')}</span></label>
                        <input id="chant-speed" type="range" min="1000" max="10000" step="500" value={settings.autoChantInterval} onChange={e => updateSettings({ autoChantInterval: parseInt(e.target.value) })} className="w-full h-2 bg-light-secondary dark:bg-dark-secondary rounded-lg appearance-none cursor-pointer accent-light-accent dark:accent-dark-accent" />
                    </div>
                </SettingsCard>

                <SettingsCard title={t('manage_malas')} icon={<ListIcon />}>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {malas.map(mala => {
                            const mantra = allMantras.find(m => m.id === mala.mantraId);
                            const isActive = settings.activeMalaId === mala.id;
                            return (
                                <div key={mala.id} className={`p-3 bg-light-bg dark:bg-dark-bg rounded-lg flex items-center justify-between cursor-pointer transition-all ring-2 ${isActive ? 'ring-light-accent dark:ring-dark-accent' : 'ring-transparent'}`} onClick={() => updateSettings({ activeMalaId: mala.id })}>
                                    <div>
                                        <p className="font-semibold">{mala.name} <span className="font-normal opacity-70">({mala.beadCount})</span></p>
                                        <p className="text-xs opacity-70">{mantra?.name || t('unknown_mantra')}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {isActive && <span className="text-xs font-bold text-light-accent dark:text-dark-accent">{t('active')}</span>}
                                        {malas.length > 1 && <button onClick={(e) => {e.stopPropagation(); deleteMala(mala.id)}} className="p-2 rounded-full text-red-500 hover:bg-red-500/10">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                     <div className="p-3 bg-light-bg/50 dark:bg-dark-bg/50 rounded-lg space-y-3">
                        <h3 className="font-semibold text-lg">{t('add_new_mala')}</h3>
                        <input type="text" value={newMalaName} onChange={e => setNewMalaName(e.target.value)} placeholder={t('mala_name_placeholder')} className={StyledInput}/>
                        <input type="number" value={newMalaBeads} onChange={e => setNewMalaBeads(parseInt(e.target.value))} placeholder={t('bead_count')} className={StyledInput}/>
                        <select value={selectedMantraId} onChange={e => setSelectedMantraId(e.target.value)} className={StyledSelect}>
                            <option value="" disabled>{t('select_a_mantra')}</option>
                            {allMantras.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                        <button onClick={handleAddMala} disabled={!newMalaName.trim()} className={StyledButton}>
                            <PlusIcon className="w-5 h-5 mr-2" /> {t('add_mala_button')}
                        </button>
                    </div>
                </SettingsCard>

                <SettingsCard title={t('custom_mantras')} icon={<PencilIcon />}>
                     <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {mantras.map(mantra => <CustomMantraItem key={mantra.id} mantra={mantra} />)}
                     </div>
                     <div className="p-3 bg-light-bg/50 dark:bg-dark-bg/50 rounded-lg space-y-3">
                        <h3 className="font-semibold text-lg">{t('add_custom_mantra')}</h3>
                        <input type="text" value={customMantraName} onChange={e => setCustomMantraName(e.target.value)} placeholder={t('mantra_name_placeholder')} className={StyledInput}/>
                        <textarea value={customMantraText} onChange={e => setCustomMantraText(e.target.value)} placeholder={t('mantra_text_placeholder')} className={StyledInput} rows={3}></textarea>
                        <button onClick={handleAddCustomMantra} disabled={!customMantraName.trim() || !customMantraText.trim()} className={StyledButton}>
                            <PlusIcon className="w-5 h-5 mr-2" /> {t('add_mantra_button')}
                        </button>
                    </div>
                </SettingsCard>
                
                <SettingsCard title={t('danger_zone')} icon={<WarningIcon />} className="border border-red-500/50">
                    <div className="p-3 bg-red-500/10 dark:bg-red-500/20 rounded-lg text-center">
                        <h3 className="font-bold text-red-600 dark:text-red-400">{t('reset_app_data')}</h3>
                        <p className="text-sm my-2 text-red-800 dark:text-red-300">{t('reset_app_warning')}</p>
                        <button onClick={handleReset} className="mt-2 w-auto px-4 py-2 rounded-lg bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors">
                            {t('reset_button')}
                        </button>
                    </div>
                </SettingsCard>

            </div>
        </div>
    );
};