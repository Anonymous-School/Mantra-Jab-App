import React from 'react';
import { WarningIcon } from './icons';
import { useAppContext } from '../contexts/LanguageContext';

interface PermissionPromptProps {
    onClose: () => void;
}

export const PermissionPrompt: React.FC<PermissionPromptProps> = ({ onClose }) => {
    const { t } = useAppContext();
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="m-4 p-6 bg-light-bg dark:bg-dark-secondary rounded-2xl max-w-sm w-full shadow-2xl text-center">
                <WarningIcon className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-light-text dark:text-dark-text mb-2">{t('permission_denied_title')}</h2>
                <p className="text-light-text/80 dark:text-dark-text/80 mb-6">{t('permission_denied_message')}</p>
                <button
                    onClick={onClose}
                    className="w-full p-2.5 rounded-lg bg-light-accent dark:bg-dark-accent text-white dark:text-dark-bg font-semibold hover:opacity-90 transition-opacity"
                >
                    {t('got_it')}
                </button>
            </div>
        </div>
    );
};
