import { useState, useEffect, useCallback } from 'react';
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

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveGameToStorage(gameState);
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [gameState]);

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      setGameState((prev) => {
        if (prev.gameOver) return prev;

        const cell = prev.board[r][c];
        if (cell.isOpened || cell.isFlagged) return prev;

        const newBoard = prev.board.map((row) =>
          row.map((cell) => ({ ...cell })),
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

        if (!isExploded && !isWin && onCellOpened) {
          onCellOpened({
            neighborMines: clickedCell.neighborMines,
            isMine: clickedCell.isMine,
          });
        }

        return {
          board: newBoard,
          firstClick: newFirstClick,
          gameOver: isExploded || isWin,
        };
      });
    },
    [onCellOpened],
  );

  const handleFlagClick = useCallback((r: number, c: number) => {
    setGameState((prev) => {
      if (prev.gameOver) return prev;

      const newBoard = prev.board.map((row) =>
        row.map((cell) => ({ ...cell })),
      );
      const changed = toggleFlagModel(newBoard, r, c);

      if (changed) {
        return { ...prev, board: newBoard };
      }
      return prev;
    });
  }, []);

  const resetGame = useCallback(() => {
    setGameState({
      board: createBoardModel(),
      firstClick: false,
      gameOver: false,
    });
  }, []);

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
