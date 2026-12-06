import { Board, Cell, GameState } from './types';
import { VALID_PRESETS } from './constants';

export function createBoardModel(width: number, height: number): Board {
  const board: Board = [];
  for (let rw = 0; rw < height; rw++) {
    const row: Cell[] = [];
    for (let col = 0; col < width; col++) {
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
  minesCount: number,
): void {
  const height = board.length;
  const width = board[0].length;
  let placedMines = 0;
  while (placedMines < minesCount) {
    const r = Math.floor(Math.random() * height);
    const c = Math.floor(Math.random() * width);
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
  const height = board.length;
  const width = board[0].length;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const cell = board[r]?.[c];
      if (!cell || cell.isMine) continue;
      let minesFound = 0;
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const nr = r + i;
          const nc = c + j;
          if (nr >= 0 && nr < height && nc >= 0 && nc < width) {
            if (board[nr]?.[nc]?.isMine) minesFound++;
          }
        }
      }
      cell.neighborMines = minesFound;
    }
  }
}

export function openCellModel(board: Board, r: number, c: number): void {
  const height = board.length;
  const width = board[0].length;
  if (r < 0 || r >= height || c < 0 || c >= width) return;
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
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      if (board[r]?.[c]?.isFlagged) count++;
    }
  }
  return count;
}

export function toggleFlagModel(
  board: Board,
  r: number,
  c: number,
  maxFlags: number,
): boolean {
  const height = board.length;
  const width = board[0].length;
  if (r < 0 || r >= height || c < 0 || c >= width) return false;
  const cell = board[r]?.[c];
  if (!cell || cell.isOpened) return false;

  if (!cell.isFlagged) {
    if (countFlagsModel(board) >= maxFlags) return false;
  }
  cell.isFlagged = !cell.isFlagged;
  return true;
}

export function checkWinModel(board: Board): boolean {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      const cell = board[r]?.[c];
      if (cell && !cell.isMine && !cell.isOpened) return false;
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

  if (
    s.firstClick === undefined ||
    s.status === undefined ||
    !s.board ||
    s.width === undefined ||
    s.height === undefined ||
    s.mines === undefined
  ) {
    return false;
  }

  if (Object.keys(s).length !== 6) {
    return false;
  }

  const validStatuses = ['playing', 'won', 'lost'];
  if (
    typeof s.firstClick !== 'boolean' ||
    !Number.isInteger(s.width) ||
    !Number.isInteger(s.height) ||
    !Number.isInteger(s.mines) ||
    !validStatuses.includes(s.status as string)
  ) {
    return false;
  }

  const width = s.width as number;
  const height = s.height as number;
  const minesLimit = s.mines as number;

  const isPresetValid = VALID_PRESETS.some(
    (p) => p.width === width && p.height === height && p.mines === minesLimit,
  );
  if (!isPresetValid) {
    return false;
  }

  if (!s.firstClick && s.status !== 'playing') {
    return false;
  }

  if (!Array.isArray(s.board) || s.board.length !== height) {
    return false;
  }

  let minesCount = 0;
  let flagsCount = 0;
  let openedCount = 0;
  let explodedMinesCount = 0;

  for (let r = 0; r < height; r++) {
    const row = s.board[r];
    if (!Array.isArray(row) || row.length !== width) {
      return false;
    }

    for (let c = 0; c < width; c++) {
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
      if (cell.isMine && cell.isOpened && s.status !== 'lost') {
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

  if (minesCount > minesLimit || flagsCount > minesLimit) {
    return false;
  }

  if (s.firstClick && minesCount !== minesLimit) {
    return false;
  }
  if (s.firstClick && openedCount === 0) {
    return false;
  }
  if (!s.firstClick && minesCount !== 0) {
    return false;
  }

  if (!s.firstClick && openedCount > 0) {
    return false;
  }

  const isWin = checkWinModel(s.board as Board);

  if (explodedMinesCount > 0 && isWin) {
    return false;
  }

  if (s.status === 'playing' && isWin) {
    return false;
  }
  if (s.status === 'won' && !isWin) {
    return false;
  }
  if (s.status === 'lost' && explodedMinesCount === 0) {
    return false;
  }
  if (s.status === 'playing' && explodedMinesCount > 0) {
    return false;
  }

  if (explodedMinesCount > 1) {
    return false;
  }

  const board = s.board as Board;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const cell = board[r]?.[c];
      if (cell && !cell.isMine) {
        let actualMines = 0;
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            const nr = r + i;
            const nc = c + j;
            if (
              nr >= 0 &&
              nr < height &&
              nc >= 0 &&
              nc < width &&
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
