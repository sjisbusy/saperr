export interface Cell {
  isMine: boolean;
  isOpened: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export type Board = Cell[][];
export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  board: Board;
  width: number;
  height: number;
  mines: number;
  firstClick: boolean;
  status: GameStatus;
}

export interface Level {
  id: string;
  name: string;
  width: number;
  height: number;
  mines: number;
}

export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  soundEnabled: boolean;
  playerName: string;
}
