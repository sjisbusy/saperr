import { useReducer, useCallback, useEffect, useRef } from 'react';
import { GameState } from '../types';
import {
  createBoardModel,
  generateMinesModel,
  openCellModel,
  toggleFlagModel,
  checkWinModel,
  countFlagsModel,
} from '../game-logic';
import { saveGameToStorage, loadGameFromStorage } from '../storage';

type Action =
  | { type: 'OPEN_CELL'; r: number; c: number }
  | { type: 'TOGGLE_FLAG'; r: number; c: number }
  | { type: 'RESET'; width: number; height: number; mines: number };

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'OPEN_CELL': {
      if (state.status !== 'playing') return state;
      const cell = state.board[action.r]?.[action.c];
      if (!cell || cell.isOpened || cell.isFlagged) return state;

      const newBoard = state.board.map((row) =>
        row.map((item) => ({ ...item })),
      );
      let newFirstClick = state.firstClick;

      if (!newFirstClick) {
        newFirstClick = true;
        generateMinesModel(newBoard, action.r, action.c, state.mines);
      }

      openCellModel(newBoard, action.r, action.c);

      const clickedCell = newBoard[action.r][action.c];
      const isExploded = clickedCell.isMine;
      const isWin = !isExploded && checkWinModel(newBoard);

      let newStatus: GameState['status'] = 'playing';
      if (isExploded) newStatus = 'lost';
      else if (isWin) newStatus = 'won';

      return {
        ...state,
        board: newBoard,
        firstClick: newFirstClick,
        status: newStatus,
      };
    }
    case 'TOGGLE_FLAG': {
      if (state.status !== 'playing') return state;
      const newBoard = state.board.map((row) =>
        row.map((item) => ({ ...item })),
      );
      const changed = toggleFlagModel(
        newBoard,
        action.r,
        action.c,
        state.mines,
      );
      if (changed) return { ...state, board: newBoard };
      return state;
    }
    case 'RESET':
      return {
        board: createBoardModel(action.width, action.height),
        width: action.width,
        height: action.height,
        mines: action.mines,
        firstClick: false,
        status: 'playing',
      };
    default:
      return state;
  }
}

interface UseGameProps {
  levelId: string;
  width: number;
  height: number;
  mines: number;
  enabled?: boolean;
  onCellOpened?: (cell: { neighborMines: number; isMine: boolean }) => void;
}

export function useGame({
  levelId,
  width,
  height,
  mines,
  enabled = true,
  onCellOpened,
}: UseGameProps) {
  const [gameState, dispatch] = useReducer(gameReducer, undefined, () => {
    if (enabled) {
      const loaded = loadGameFromStorage(levelId);
      if (
        loaded &&
        loaded.width === width &&
        loaded.height === height &&
        loaded.mines === mines
      ) {
        return loaded;
      }
    }
    return {
      board: createBoardModel(width, height),
      width,
      height,
      mines,
      firstClick: false,
      status: 'playing' as const,
    };
  });

  useEffect(() => {
    if (
      gameState.width !== width ||
      gameState.height !== height ||
      gameState.mines !== mines
    ) {
      dispatch({ type: 'RESET', width, height, mines });
    }
  }, [
    width,
    height,
    mines,
    gameState.width,
    gameState.height,
    gameState.mines,
  ]);

  const lastClickRef = useRef<{ r: number; c: number } | null>(null);
  const prevBoardRef = useRef(gameState.board);

  useEffect(() => {
    if (!enabled) return;
    saveGameToStorage(levelId, gameState);

    const handleSaveBeforeUnload = () => {
      saveGameToStorage(levelId, gameState);
    };

    window.addEventListener('beforeunload', handleSaveBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleSaveBeforeUnload);
    };
  }, [gameState, levelId, enabled]);

  useEffect(() => {
    if (!onCellOpened || !lastClickRef.current) {
      prevBoardRef.current = gameState.board;
      return;
    }

    const prevBoard = prevBoardRef.current;
    const currBoard = gameState.board;

    let openedCount = 0;
    let hasEmptyCell = false;

    for (let r = 0; r < currBoard.length; r++) {
      for (let c = 0; c < currBoard[r].length; c++) {
        const prevCell = prevBoard[r]?.[c];
        const currCell = currBoard[r]?.[c];

        if (
          prevCell &&
          currCell &&
          !prevCell.isOpened &&
          currCell.isOpened &&
          !currCell.isMine
        ) {
          openedCount++;
          if (currCell.neighborMines === 0) {
            hasEmptyCell = true;
          }
        }
      }
    }

    if (openedCount > 0) {
      if (openedCount > 1 || hasEmptyCell) {
        onCellOpened({ neighborMines: 0, isMine: false });
      } else {
        const { r, c } = lastClickRef.current;
        const clickedCell = currBoard[r][c];
        onCellOpened({
          neighborMines: clickedCell.neighborMines,
          isMine: clickedCell.isMine,
        });
      }
    }

    lastClickRef.current = null;
    prevBoardRef.current = gameState.board;
  }, [gameState.board, onCellOpened]);

  const handleCellClick = useCallback((r: number, c: number) => {
    lastClickRef.current = { r, c };
    dispatch({ type: 'OPEN_CELL', r, c });
  }, []);

  const handleFlagClick = useCallback((r: number, c: number) => {
    dispatch({ type: 'TOGGLE_FLAG', r, c });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET', width, height, mines });
  }, [width, height, mines]);

  return {
    gameState,
    flagsCount: countFlagsModel(gameState.board),
    isWin: gameState.status === 'won',
    gameOver: gameState.status !== 'playing',
    handleCellClick,
    handleFlagClick,
    resetGame,
  };
}
