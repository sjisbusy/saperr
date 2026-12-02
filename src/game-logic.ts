import { Board, Cell, GameState } from './types';
import { BOARD_SIZE, MINE_COUNT } from './constants';

export function createBoardModel(): Board {
  const board: Board = [];
  for (let rw = 0; rw < BOARD_SIZE; rw++) {
    const row: Cell[] = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      row.push({
        isMine: false,
        isOpened: false,
        isFlagged: false,
        neighborMines: 0,
      });
    }
    board.push(row);
  }
  return board;
}

export function generateMinesModel(
  board: Board,
  firstRow: number,
  firstCol: number,
): void {
  let placedMines = 0;
  while (placedMines < MINE_COUNT) {
    const r = Math.floor(Math.random() * BOARD_SIZE);
    const c = Math.floor(Math.random() * BOARD_SIZE);
    const isSafeZone =
      Math.abs(r - firstRow) <= 1 && Math.abs(c - firstCol) <= 1;
    const cell = board[r]?.[c];
    if (cell && !isSafeZone && !cell.isMine) {
      cell.isMine = true;
      placedMines++;
    }
  }
  countNeighborMinesModel(board);
}

export function countNeighborMinesModel(board: Board): void {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = board[r]?.[c];
      if (!cell || cell.isMine) continue;

      let minesFound = 0;
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const neighborRow = r + i;
          const neighborCol = c + j;
          if (
            neighborRow >= 0 &&
            neighborRow < BOARD_SIZE &&
            neighborCol >= 0 &&
            neighborCol < BOARD_SIZE
          ) {
            if (board[neighborRow]?.[neighborCol]?.isMine) {
              minesFound++;
            }
          }
        }
      }
      cell.neighborMines = minesFound;
    }
  }
}

export function openCellModel(board: Board, r: number, c: number): void {
  if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return;
  const cell = board[r]?.[c];
  if (!cell || cell.isOpened || cell.isFlagged) return;

  cell.isOpened = true;

  if (!cell.isMine && cell.neighborMines === 0) {
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        openCellModel(board, r + i, c + j);
      }
    }
  }
}

export function countFlagsModel(board: Board): number {
  let count = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r]?.[c]?.isFlagged) {
        count++;
      }
    }
  }
  return count;
}

export function toggleFlagModel(board: Board, r: number, c: number): boolean {
  if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return false;
  const cell = board[r]?.[c];
  if (!cell || cell.isOpened) return false;

  if (!cell.isFlagged) {
    if (countFlagsModel(board) >= MINE_COUNT) {
      return false;
    }
  }

  cell.isFlagged = !cell.isFlagged;
  return true;
}

export function checkWinModel(board: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = board[r]?.[c];
      if (cell && !cell.isMine && !cell.isOpened) {
        return false;
      }
    }
  }
  return true;
}

export function isValidGameState(state: unknown): state is GameState {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return false;
  }

  if (Object.getPrototypeOf(state) !== Object.prototype) {
    return false;
  }

  const s = state as Record<string, unknown>;

  if (s.firstClick === undefined || s.gameOver === undefined || !s.board) {
    return false;
  }
  if (Object.keys(s).length !== 3) {
    return false;
  }
  if (typeof s.firstClick !== 'boolean' || typeof s.gameOver !== 'boolean') {
    return false;
  }

  if (!s.firstClick && s.gameOver) {
    return false;
  }

  if (!Array.isArray(s.board) || s.board.length !== BOARD_SIZE) {
    return false;
  }

  let minesCount = 0;
  let flagsCount = 0;
  let openedCount = 0;
  let explodedMinesCount = 0;

  for (let r = 0; r < BOARD_SIZE; r++) {
    const row = s.board[r];
    if (!Array.isArray(row) || row.length !== BOARD_SIZE) {
      return false;
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = row[c] as Record<string, unknown>;

      if (!cell || typeof cell !== 'object' || Array.isArray(cell)) {
        return false;
      }
      if (Object.getPrototypeOf(cell) !== Object.prototype) {
        return false;
      }
      if (Object.keys(cell).length !== 4) {
        return false;
      }

      const validBooleans =
        typeof cell.isMine === 'boolean' &&
        typeof cell.isOpened === 'boolean' &&
        typeof cell.isFlagged === 'boolean';

      const validNeighborCount =
        typeof cell.neighborMines === 'number' &&
        Number.isInteger(cell.neighborMines) &&
        cell.neighborMines >= 0 &&
        cell.neighborMines <= 8;

      if (!validBooleans || !validNeighborCount) {
        return false;
      }

      if (cell.isOpened && cell.isFlagged) {
        return false;
      }
      if (cell.isMine && cell.neighborMines !== 0) {
        return false;
      }
      if (cell.isMine && cell.isOpened && !s.gameOver) {
        return false;
      }

      if (cell.isMine) {
        minesCount++;
        if (cell.isOpened) explodedMinesCount++;
      }
      if (cell.isFlagged) flagsCount++;
      if (cell.isOpened) openedCount++;
    }
  }

  if (minesCount > MINE_COUNT || flagsCount > MINE_COUNT) {
    return false;
  }

  if (s.firstClick && minesCount !== MINE_COUNT) {
    return false;
  }
  if (s.firstClick && openedCount === 0) {
    return false;
  }
  if (!s.firstClick && minesCount !== 0) {
    return false;
  }

  const isWin = checkWinModel(s.board as Board);
  if (!s.gameOver && isWin) {
    return false;
  }
  if (s.gameOver && explodedMinesCount === 0 && !isWin) {
    return false;
  }

  if (explodedMinesCount > 1) {
    return false;
  }

  const board = s.board as Board;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = board[r]?.[c];
      if (cell && !cell.isMine) {
        let actualMines = 0;
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            const nr = r + i;
            const nc = c + j;
            if (
              nr >= 0 &&
              nr < BOARD_SIZE &&
              nc >= 0 &&
              nc < BOARD_SIZE &&
              board[nr]?.[nc]?.isMine
            ) {
              actualMines++;
            }
          }
        }
        if (cell.neighborMines !== actualMines) {
          return false;
        }
      }
    }
  }

  return true;
}
