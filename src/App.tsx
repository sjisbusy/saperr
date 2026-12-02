import { useState, useEffect, useRef } from 'react';
import { useGame } from './hooks/useGame';
import { MINE_COUNT } from './constants';
import { GameField } from './components/GameField';
import { Controls } from './components/Controls';
import confetti from 'canvas-confetti';
import {
  playClickSound,
  playFlagSound,
  playExplosionSound,
  playWinSound,
  playButtonSound,
  playRevealAreaSound,
  playConfirmLossSound,
  toggleMute,
  isMuted,
} from './sound';

export default function App() {
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('playerName') || '',
  );
  const [muted, setMuted] = useState(isMuted());

  const handleCellOpened = (cell: {
    neighborMines: number;
    isMine: boolean;
  }) => {
    if (cell.neighborMines === 0) {
      playRevealAreaSound();
    } else {
      playClickSound();
    }
  };

  const {
    gameState,
    flagsCount,
    isWin,
    handleCellClick,
    handleFlagClick,
    resetGame,
  } = useGame({
    onCellOpened: handleCellOpened,
  });

  const prevGameOverRef = useRef(gameState.gameOver);
  const alertShownRef = useRef(false);
  const alertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAlertTimer = () => {
    if (alertTimerRef.current !== null) {
      clearTimeout(alertTimerRef.current);
      alertTimerRef.current = null;
    }
  };

  const handleNameChange = (name: string) => {
    setPlayerName(name);
    localStorage.setItem('playerName', name);
  };

  const handleToggleSound = () => {
    const newMuted = toggleMute();
    setMuted(newMuted);
    if (!newMuted) playButtonSound();
  };

  const onCellClick = (r: number, c: number) => {
    if (gameState.gameOver) return;

    const cell = gameState.board[r][c];
    if (cell.isOpened || cell.isFlagged) return;
    handleCellClick(r, c);
  };

  const onFlagClick = (r: number, c: number) => {
    if (gameState.gameOver) return;

    const cell = gameState.board[r][c];
    if (cell.isOpened) return;

    if (cell.isFlagged) {
      handleFlagClick(r, c);
      playFlagSound();
      return;
    }

    if (flagsCount >= MINE_COUNT) {
      return;
    }

    handleFlagClick(r, c);
    playFlagSound();
  };

  useEffect(() => {
    if (gameState.gameOver && !prevGameOverRef.current) {
      const hitMine = gameState.board.some((row) =>
        row.some((c) => c.isMine && c.isOpened),
      );

      if (hitMine) {
        playExplosionSound();
        if (!alertShownRef.current) {
          alertShownRef.current = true;
          clearAlertTimer();
          alertTimerRef.current = setTimeout(() => {
            alertTimerRef.current = null;
            playConfirmLossSound();
            alert('💣 ВЫ ПРОИГРАЛИ !💣');
          }, 300);
        }
      } else {
        playWinSound();
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        if (!alertShownRef.current) {
          alertShownRef.current = true;
          clearAlertTimer();
          alertTimerRef.current = setTimeout(() => {
            alertTimerRef.current = null;
            alert('🎉 ВЫ ПОБЕДИЛИ !🎉');
          }, 500);
        }
      }
      prevGameOverRef.current = true;
    } else if (!gameState.gameOver) {
      clearAlertTimer();
      prevGameOverRef.current = false;
      alertShownRef.current = false;
    }
  }, [gameState.gameOver, gameState.board]);

  const handleReset = () => {
    clearAlertTimer();
    resetGame();
    playButtonSound();
  };

  const hitMine = gameState.board.some((row) =>
    row.some((c) => c.isMine && c.isOpened),
  );
  let appClass = 'app-container';
  if (gameState.gameOver) {
    appClass += hitMine ? ' game-over-effect' : ' game-win-effect';
  }

  return (
    <div className={appClass}>
      <Controls
        playerName={playerName}
        onNameChange={handleNameChange}
        onReset={handleReset}
        flagsCount={flagsCount}
        isMuted={muted}
        onToggleSound={handleToggleSound}
      />
      <GameField
        board={gameState.board}
        gameOver={gameState.gameOver}
        isWin={isWin}
        onCellClick={onCellClick}
        onFlagClick={onFlagClick}
      />
    </div>
  );
}
