import { useState, useCallback, useRef } from 'react';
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

interface UseGameProps {
  onCellOpened?: (cell: { neighborMines: number; isMine: boolean }) => void;
}

export function useGame({ onCellOpened }: UseGameProps = {}) {
  const [gameState, setGameState] = useState<GameState>(() =>
    loadGameFromStorage(),
  );
  const stateRef = useRef<GameState>(gameState);

  const updateState = useCallback((nextState: GameState) => {
    stateRef.current = nextState;
    setGameState(nextState);
    saveGameToStorage(nextState);
  }, []);

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      const prev = stateRef.current;
      if (prev.gameOver) return;

      const cell = prev.board[r]?.[c];
      if (!cell || cell.isOpened || cell.isFlagged) return;

      const newBoard = prev.board.map((row) =>
        row.map((item) => ({ ...item })),
      );
      let newFirstClick = prev.firstClick;

      if (!newFirstClick) {
        newFirstClick = true;
        generateMinesModel(newBoard, r, c);
      }

      openCellModel(newBoard, r, c);

      const clickedCell = newBoard[r][c];
      const isExploded = clickedCell.isMine;
      const isWin = !isExploded && checkWinModel(newBoard);

      const nextState: GameState = {
        board: newBoard,
        firstClick: newFirstClick,
        gameOver: isExploded || isWin,
      };

      updateState(nextState);

      if (!isExploded && !isWin && onCellOpened) {
        onCellOpened({
          neighborMines: clickedCell.neighborMines,
          isMine: clickedCell.isMine,
        });
      }
    },
    [onCellOpened, updateState],
  );

  const handleFlagClick = useCallback(
    (r: number, c: number) => {
      const prev = stateRef.current;
      if (prev.gameOver) return;

      const newBoard = prev.board.map((row) =>
        row.map((item) => ({ ...item })),
      );
      const changed = toggleFlagModel(newBoard, r, c);

      if (changed) {
        updateState({ ...prev, board: newBoard });
      }
    },
    [updateState],
  );

  const resetGame = useCallback(() => {
    updateState({
      board: createBoardModel(),
      firstClick: false,
      gameOver: false,
    });
  }, [updateState]);

  const flagsCount = countFlagsModel(gameState.board);
  const isWin = gameState.gameOver && checkWinModel(gameState.board);

  return {
    gameState,
    flagsCount,
    isWin,
    handleCellClick,
    handleFlagClick,
    resetGame,
  };
}
