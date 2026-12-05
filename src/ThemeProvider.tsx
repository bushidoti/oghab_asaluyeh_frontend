import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {ConfigProvider} from 'antd';
import fa_IR from 'antd/lib/locale/fa_IR';
import {buildAntdTheme, palettes, ThemeMode} from './theme';

type Preference = ThemeMode | 'system';
const STORAGE_KEY = 'ui_theme';

interface ThemeApi {
    mode: ThemeMode;
    preference: Preference;
    toggle: () => void;
}

const ThemeContext = createContext<ThemeApi>({mode: 'light', preference: 'system', toggle: () => undefined});
export const useThemeMode = () => useContext(ThemeContext);

const readPreference = (): Preference => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'light' || saved === 'dark' ? saved : 'system';
    } catch {
        return 'system';
    }
};

const systemMode = (): ThemeMode =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

/** Root provider: Ant Design theme + RTL/Persian locale, light/dark switch, CSS data-theme attribute. */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [preference, setPreference] = useState<Preference>(readPreference);
    const [system, setSystem] = useState<ThemeMode>(systemMode);

    useEffect(() => {
        const query = window.matchMedia?.('(prefers-color-scheme: dark)');
        if (!query) return;
        const onChange = () => setSystem(query.matches ? 'dark' : 'light');
        query.addEventListener('change', onChange);
        return () => query.removeEventListener('change', onChange);
    }, []);

    const mode: ThemeMode = preference === 'system' ? system : preference;

    useEffect(() => {
        document.documentElement.dataset.theme = mode;
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palettes[mode].siderBg);
    }, [mode]);

    const toggle = useCallback(() => {
        const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
        setPreference(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* private mode: the choice just will not persist */
        }
    }, [mode]);

    const antdTheme = useMemo(() => buildAntdTheme(mode), [mode]);
    const api = useMemo(() => ({mode, preference, toggle}), [mode, preference, toggle]);

    return (
        <ThemeContext.Provider value={api}>
            <ConfigProvider locale={fa_IR} direction="rtl" theme={antdTheme}>
                {children}
            </ConfigProvider>
        </ThemeContext.Provider>
    );
};
