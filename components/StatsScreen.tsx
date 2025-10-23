import React from 'react';
import type { DailyStat } from '../types';
import { useAppContext } from '../contexts/LanguageContext';
import { FireIcon, TrophyIcon, AllChantsIcon, MalaCompleteIcon } from './icons';

const StatCard: React.FC<{ title: string; value: string | number; description: string; icon: React.ReactNode }> = ({ title, value, description, icon }) => (
    <div className="bg-gradient-to-br from-light-secondary/50 to-light-secondary/20 dark:from-dark-secondary/50 dark:to-dark-secondary/20 p-4 rounded-2xl shadow-sm flex flex-col justify-between transition-transform duration-300 hover:scale-105 hover:shadow-lg">
        <div className="flex items-start justify-between">
            <div className="text-light-accent dark:text-dark-accent w-10 h-10">{icon}</div>
            <p className="text-4xl font-bold text-light-text dark:text-dark-text">{value}</p>
        </div>
        <div className="mt-4 text-left">
            <p className="font-semibold text-light-text dark:text-dark-text">{title}</p>
            <p className="text-xs text-light-text/60 dark:text-dark-text/60 mt-1">{description}</p>
        </div>
    </div>
);

const ActivityChart: React.FC<{ dailyStats: DailyStat[] }> = ({ dailyStats }) => {
    const { t } = useAppContext();
    const today = new Date();
    const last7Days: { date: string; count: number }[] = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        const dayStat = dailyStats.find(d => d.date === dateString);
        last7Days.push({ date: dateString, count: dayStat?.count || 0 });
    }
    
    const maxCount = Math.max(...last7Days.map(d => d.count), 1); // Avoid division by zero

    return (
        <div className="bg-light-secondary/40 dark:bg-dark-secondary/40 p-4 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 text-center">{t('daily_activity')}</h2>
            <div className="flex justify-around items-end h-40 space-x-2">
                {last7Days.map(({ date, count }) => (
                    <div key={date} className="flex flex-col items-center flex-1 group">
                         <div className="text-xs font-bold text-light-accent dark:text-dark-accent mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{count > 0 ? count : ''}</div>
                        <div
                            className="w-full bg-gradient-to-t from-light-accent/60 to-light-accent/80 dark:from-dark-accent/60 dark:to-dark-accent/80 rounded-t-md group-hover:opacity-100 opacity-80 transition-all"
                            style={{ height: `${(count / maxCount) * 100}%` }}
                            title={`${count} ${t('chants')}`}
                        />
                        <p className="text-xs mt-2 text-light-text/70 dark:text-dark-text/70">
                            {new Date(date).toLocaleDateString(t('locale') as string, { weekday: 'short' })}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};


export const StatsScreen: React.FC = () => {
    const { stats, t } = useAppContext();

    return (
        <div className="h-full p-4 pb-28 overflow-y-auto text-light-text dark:text-dark-text">
            <h1 className="text-3xl font-bold mb-8 text-center">{t('stats_title')}</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                <StatCard 
                    title={t('current_streak')} 
                    value={stats.currentStreak}
                    icon={<FireIcon />}
                    description={t('current_streak_desc')}
                />
                 <StatCard 
                    title={t('longest_streak')} 
                    value={stats.longestStreak}
                    icon={<TrophyIcon />}
                    description={t('longest_streak_desc')}
                />
                 <StatCard 
                    title={t('total_chants')}
                    value={stats.totalCount.toLocaleString()}
                    icon={<AllChantsIcon />}
                    description={t('total_chants_desc')}
                />
                 <StatCard 
                    title={t('malas_completed')}
                    value={stats.malasCompleted.toLocaleString()}
                    icon={<MalaCompleteIcon />}
                    description={t('malas_completed_desc')}
                />
            </div>

            <div className="mt-6 max-w-2xl mx-auto">
                {stats.dailyStats.length > 0 ? (
                    <ActivityChart dailyStats={stats.dailyStats} />
                ) : (
                    <div className="text-center p-8 bg-light-secondary/40 dark:bg-dark-secondary/40 rounded-2xl">
                        <p>{t('no_activity')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};