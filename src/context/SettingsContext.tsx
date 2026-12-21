import { useState, useEffect, ReactNode } from 'react';
import { Settings, Theme } from '../types';
import { SettingsContext } from './settings-context';
import { setMuted } from '../sound';

const defaultSettings: Settings = {
  theme: 'light',
  soundEnabled: true,
  playerName: '',
};

const STORAGE_KEY = 'minesweeper_settings';

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function sanitizeSettings(raw: unknown): Settings {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaultSettings;
  }

  const r = raw as Record<string, unknown>;

  const theme: Theme = isTheme(r.theme) ? r.theme : defaultSettings.theme;
  const soundEnabled: boolean =
    typeof r.soundEnabled === 'boolean'
      ? r.soundEnabled
      : defaultSettings.soundEnabled;
  const playerName: string =
    typeof r.playerName === 'string'
      ? r.playerName.substring(0, 15)
      : defaultSettings.playerName;

  return { theme, soundEnabled, playerName };
}

function loadSettings(): Settings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      return sanitizeSettings(parsed);
    }
  } catch (e) {
    console.warn('Ошибка загрузки настроек', e);
  }

  try {
    const legacyName = localStorage.getItem('playerName');
    if (legacyName) {
      const migrated = sanitizeSettings({
        ...defaultSettings,
        playerName: legacyName,
      });
      localStorage.removeItem('playerName');
      return migrated;
    }
  } catch (e) {
    console.warn('Не удалось прочитать старое имя игрока', e);
  }

  return defaultSettings;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('Не удалось сохранить настройки', e);
    }

    setMuted(!settings.soundEnabled);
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
