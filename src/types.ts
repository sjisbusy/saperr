export interface Cell {
  isMine: boolean;
  isOpened: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export type Board = Cell[][];

export interface GameState {
  board: Board;
  firstClick: boolean;
  gameOver: boolean;
}
