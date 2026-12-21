import { GameState } from './types';
import { createBoardModel, isValidGameState } from './game-logic';

const SAVE_KEY = 'minesweeper_save_v2';
const SELECTED_LEVEL_KEY = 'minesweeper_level';

export interface SavedGame {
  levelId: string;
  state: GameState;
}

function isSavedGameWrapper(value: unknown): value is SavedGame {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const v = value as Record<string, unknown>;
  if (typeof v.levelId !== 'string' || v.levelId.length === 0) return false;
  if (!('state' in v)) return false;
  return isValidGameState(v.state);
}

export function saveGameToStorage(levelId: string, state: GameState): void {
  try {
    const wrapper: SavedGame = { levelId, state };
    localStorage.setItem(SAVE_KEY, JSON.stringify(wrapper));
  } catch (e) {
    console.warn('Не удалось сохранить игру', e);
  }
}

export function loadGameFromStorage(levelId: string): GameState | null {
  const saved = loadAnySavedGame();
  if (!saved) return null;
  if (saved.levelId !== levelId) return null;
  return saved.state;
}

export function loadAnySavedGame(): SavedGame | null {
  try {
    const data = localStorage.getItem(SAVE_KEY);
    if (!data) return null;

    const parsed: unknown = JSON.parse(data);
    if (isSavedGameWrapper(parsed)) {
      return parsed;
    }

    console.warn('Сохранение повреждено, начинаем новую игру');
    localStorage.removeItem(SAVE_KEY);
    return null;
  } catch (e) {
    console.warn('Сохранение повреждено, начинаем новую игру', e);
    localStorage.removeItem(SAVE_KEY);
    return null;
  }
}

export function getLastSelectedLevelId(): string | null {
  try {
    return localStorage.getItem(SELECTED_LEVEL_KEY);
  } catch {
    return null;
  }
}

export function setLastSelectedLevelId(levelId: string): void {
  try {
    localStorage.setItem(SELECTED_LEVEL_KEY, levelId);
  } catch (e) {
    console.warn('Не удалось сохранить выбранный уровень', e);
  }
}

export function createDefaultGameState(
  width: number,
  height: number,
  mines: number,
): GameState {
  return {
    board: createBoardModel(width, height),
    width,
    height,
    mines,
    firstClick: false,
    status: 'playing',
  };
}
