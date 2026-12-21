import { createContext, useContext } from 'react';

export type GameEffect = 'won' | 'lost' | null;

export interface LayoutContextValue {
  setGameEffect: (effect: GameEffect) => void;
}

export const LayoutContext = createContext<LayoutContextValue | undefined>(
  undefined,
);

export function useLayoutContext(): LayoutContextValue {
  const ctx = useContext(LayoutContext);
  if (!ctx) {
    throw new Error('useLayoutContext must be used within a Layout');
  }
  return ctx;
}
