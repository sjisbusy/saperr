import { createContext } from 'react';
import { Settings } from '../types';

export interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);
