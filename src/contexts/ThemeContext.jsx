import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cryptoStorage } from '../utils/cryptoStorage.js';

const DEFAULT_PREFS = {
  theme: 'sea-light', // 'sea-light' | 'sea-dark'
  motion: 'auto', // 'auto' | 'on' | 'off'
};

const ThemeContext = createContext({
  theme: 'sea-light',
  setTheme: () => {},
  toggleTheme: () => {},
  motion: 'auto',
  motionEnabled: true,
  toggleMotion: () => {},
});

function readSystemReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ThemeProvider({ children }) {
  const [prefs, setPrefs] = useState(() => {
    const loaded = cryptoStorage.load('UI_PREFS_STATE', DEFAULT_PREFS);
    return {
      theme: loaded?.theme === 'sea-dark' ? 'sea-dark' : 'sea-light',
      motion: loaded?.motion === 'on' || loaded?.motion === 'off' ? loaded.motion : 'auto',
    };
  });

  const [prefersReduced, setPrefersReduced] = useState(readSystemReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const motionEnabled = prefs.motion === 'on' ? true : prefs.motion === 'off' ? false : !prefersReduced;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-motion', motionEnabled ? 'on' : 'off');
    root.style.colorScheme = prefs.theme === 'sea-light' ? 'light' : 'dark';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'sea-dark' ? '#0A1618' : '#F4F7F6');
    }
    cryptoStorage.save('UI_PREFS_STATE', prefs);
  }, [prefs, motionEnabled]);

  const setTheme = useCallback((nextTheme) => {
    setPrefs((prev) => ({
      ...prev,
      theme: nextTheme === 'sea-dark' ? 'sea-dark' : 'sea-light',
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'sea-light' ? 'sea-dark' : 'sea-light',
    }));
  }, []);

  const toggleMotion = useCallback(() => {
    setPrefs((prev) => {
      const currentlyOn = prev.motion === 'on' ? true : prev.motion === 'off' ? false : !prefersReduced;
      return { ...prev, motion: currentlyOn ? 'off' : 'on' };
    });
  }, [prefersReduced]);

  const value = useMemo(
    () => ({
      theme: prefs.theme,
      setTheme,
      toggleTheme,
      motion: prefs.motion,
      motionEnabled,
      toggleMotion,
    }),
    [prefs.theme, prefs.motion, motionEnabled, setTheme, toggleTheme, toggleMotion]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
