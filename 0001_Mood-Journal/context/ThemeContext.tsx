"use client";

import { createContext, useContext, useState, ReactNode, useMemo, useEffect } from 'react';

export type Theme = 'neutral' | 'joy' | 'sadness' | 'anger' | 'fear';

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setTheme] = useState<Theme>('neutral');

    useEffect(() => {
        // Remove all theme classes and add the current one
        document.documentElement.classList.remove('theme-neutral', 'theme-joy', 'theme-sadness', 'theme-anger', 'theme-fear');
        document.documentElement.classList.add(`theme-${theme}`);
    }, [theme]);

    const value = useMemo(() => ({ theme, setTheme }), [theme]);

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
