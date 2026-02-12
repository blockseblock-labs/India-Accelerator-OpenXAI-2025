import React from 'react';
import { PaletteIcon } from './Icons';

interface NoteThemeSelectorProps {
    currentTheme: string;
    onThemeChange: (theme: string) => void;
}

const THEMES = [
    { id: 'professional', name: 'Professional' },
    { id: 'academic', name: 'Academic' },
    { id: 'developer', name: 'Developer' },
    { id: 'creative', name: 'Creative' },
    { id: 'cartoon', name: 'Cartoon' },
    { id: 'explanatory', name: 'Explanatory' },
];

export const NoteThemeSelector: React.FC<NoteThemeSelectorProps> = ({ currentTheme, onThemeChange }) => {
    return (
        <div className="mt-2">
            <div className="flex items-center gap-2 mb-2">
                <PaletteIcon />
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Theme</h3>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
                {THEMES.map(theme => (
                    <button
                        key={theme.id}
                        onClick={() => onThemeChange(theme.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors duration-200 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 focus:ring-sky-500 ${
                            currentTheme === theme.id
                                ? 'bg-sky-500 text-white'
                                : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300'
                        }`}
                        aria-pressed={currentTheme === theme.id}
                    >
                        {theme.name}
                    </button>
                ))}
            </div>
        </div>
    );
};
