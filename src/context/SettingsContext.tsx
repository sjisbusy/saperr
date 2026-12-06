import { useState, useEffect, ReactNode } from 'react';
import { Settings } from '../types';
import { SettingsContext } from './settings-context';

const defaultSettings: Settings = {
  theme: 'light',
  soundEnabled: true,
  playerName: '',
};

const STORAGE_KEY = 'minesweeper_settings';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          !Array.isArray(parsed)
        ) {
          return { ...defaultSettings, ...parsed };
        }
      }
    } catch (e) {
      console.warn('Ошибка загрузки настроек', e);
    }
    return defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
