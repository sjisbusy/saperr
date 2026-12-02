import { GameState } from './types';
import { createBoardModel, isValidGameState } from './game-logic';

const SAVE_KEY = 'minesweeper_save';

export function saveGameToStorage(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Не удалось сохранить игру', e);
  }
}

export function loadGameFromStorage(): GameState {
  try {
    const data = localStorage.getItem(SAVE_KEY);
    if (!data) throw new Error('No save');

    const parsed = JSON.parse(data);
    if (!isValidGameState(parsed)) throw new Error('Invalid save');

    return parsed;
  } catch (e) {
    console.warn('Сохранение повреждено, начинаем новую игру', e);
    localStorage.removeItem(SAVE_KEY);
    return {
      board: createBoardModel(),
      firstClick: false,
      gameOver: false,
    };
  }
}
