import { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from './hooks/useGame';
import { GameField } from './components/GameField';
import { Controls } from './components/Controls';
import { LevelSelector } from './components/LevelSelector';
import { GameOverModal } from './components/GameOverModal';
import { useQuery } from '@tanstack/react-query';
import { SettingsProvider } from './context/SettingsContext';
import { useSettings } from './context/useSettings';
import { Level } from './types';
import { fetchLevels } from './api';
import confetti from 'canvas-confetti';
import {
  playClickSound,
  playFlagSound,
  playExplosionSound,
  playWinSound,
  playButtonSound,
  playRevealAreaSound,
  toggleMute,
  isMuted,
} from './sound';

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

function AppContent() {
  const { settings, updateSettings } = useSettings();

  const [search, setSearch] = useState('');
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(() => {
    return localStorage.getItem('minesweeper_level') || null;
  });
  const [levelRemovedMessage, setLevelRemovedMessage] = useState<string | null>(
    null,
  );

  const {
    data: levels,
    isLoading,
    isError,
    refetch,
  } = useQuery<Level[]>({
    queryKey: ['levels', search],
    queryFn: ({ signal }) => fetchLevels(search, signal),
    retry: false,
  });

  const [activeLevel, setActiveLevel] = useState<Level>({
    id: 'default',
    name: 'Новичок',
    width: 9,
    height: 9,
    mines: 10,
  });

  useEffect(() => {
    if (!levels || levels.length === 0) return;

    if (!selectedLevelId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveLevel(levels[0]);
      setSelectedLevelId(levels[0].id);
      localStorage.setItem('minesweeper_level', levels[0].id);
      return;
    }

    const found = levels.find((l) => l.id === selectedLevelId);

    if (found) {
      setActiveLevel(found);
    } else if (search === '' && levels.length > 0) {
      const fallback = levels[0];
      setActiveLevel(fallback);
      setSelectedLevelId(fallback.id);
      localStorage.setItem('minesweeper_level', fallback.id);
      setLevelRemovedMessage(
        `Выбранный уровень больше недоступен. Загружен «${fallback.name}».`,
      );
    }
  }, [levels, selectedLevelId, search]);

  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('playerName') || '',
  );
  const [muted, setMuted] = useState(isMuted());

  const handleNameChange = (name: string) => {
    setPlayerName(name);
    localStorage.setItem('playerName', name);
  };

  const handleToggleSound = () => {
    const newMuted = toggleMute();
    setMuted(newMuted);
    if (!newMuted) playButtonSound();
  };

  const handleCellOpened = useCallback(
    (cell: { neighborMines: number; isMine: boolean }) => {
      if (cell.neighborMines === 0) playRevealAreaSound();
      else playClickSound();
    },
    [],
  );

  const { gameState, flagsCount, handleCellClick, handleFlagClick, resetGame } =
    useGame({
      onCellOpened: handleCellOpened,
      width: activeLevel.width,
      height: activeLevel.height,
      mines: activeLevel.mines,
    });

  useEffect(() => {
    if (isLoading || !levels || levels.length === 0) return;
    if (activeLevel.id === 'default') return;

    if (
      gameState.width !== activeLevel.width ||
      gameState.height !== activeLevel.height ||
      gameState.mines !== activeLevel.mines
    ) {
      resetGame();
    }
  }, [
    isLoading,
    levels,
    activeLevel.id,
    activeLevel.width,
    activeLevel.height,
    activeLevel.mines,
    gameState.width,
    gameState.height,
    gameState.mines,
    resetGame,
  ]);

  const [showModal, setShowModal] = useState(false);
  const prevStatusRef = useRef(gameState.status);

  useEffect(() => {
    if (gameState.status === 'won' || gameState.status === 'lost') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowModal(true);
    }
  }, [gameState.status]);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = gameState.status;

    if (prev === 'playing' && gameState.status === 'lost') {
      playExplosionSound();
    }
    if (prev === 'playing' && gameState.status === 'won') {
      playWinSound();
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    }
    if (gameState.status === 'playing') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowModal(false);
    }
  }, [gameState.status]);

  const handleReset = () => {
    resetGame();
    playButtonSound();
    setShowModal(false);
  };

  const handleSelectLevel = (id: string) => {
    setSelectedLevelId(id);
    localStorage.setItem('minesweeper_level', id);
    setLevelRemovedMessage(null);
  };

  const onCellClick = useCallback(
    (r: number, c: number) => {
      if (gameState.status !== 'playing') return;
      const cell = gameState.board[r][c];
      if (cell.isOpened || cell.isFlagged) return;
      handleCellClick(r, c);
    },
    [gameState.status, gameState.board, handleCellClick],
  );

  const onFlagClick = useCallback(
    (r: number, c: number) => {
      if (gameState.status !== 'playing') return;
      const cell = gameState.board[r][c];
      if (cell.isOpened) return;
      if (flagsCount >= gameState.mines && !cell.isFlagged) return;
      handleFlagClick(r, c);
      playFlagSound();
    },
    [
      gameState.status,
      gameState.board,
      flagsCount,
      gameState.mines,
      handleFlagClick,
    ],
  );

  let appClass = `app-container theme-${settings.theme}`;
  if (gameState.status === 'lost') appClass += ' game-over-effect';
  if (gameState.status === 'won') appClass += ' game-win-effect';

  return (
    <div className={appClass}>
      {levelRemovedMessage && (
        <div className="level-removed-banner">
          <span>{levelRemovedMessage}</span>
          <button onClick={() => setLevelRemovedMessage(null)}>✕</button>
        </div>
      )}

      <LevelSelector
        levels={levels ?? []}
        isLoading={isLoading}
        isError={isError}
        selectedLevelId={selectedLevelId}
        search={search}
        onSearchChange={setSearch}
        onSelectLevel={handleSelectLevel}
        onRetry={() => refetch()}
      />

      {!isLoading && (
        <>
          <Controls
            playerName={playerName}
            onNameChange={handleNameChange}
            onReset={handleReset}
            flagsCount={flagsCount}
            isMuted={muted}
            onToggleSound={handleToggleSound}
            maxMines={gameState.mines}
            theme={settings.theme}
            onToggleTheme={() =>
              updateSettings({
                theme: settings.theme === 'light' ? 'dark' : 'light',
              })
            }
          />

          <GameField
            board={gameState.board}
            status={gameState.status}
            onCellClick={onCellClick}
            onFlagClick={onFlagClick}
          />
        </>
      )}

      {showModal && (
        <GameOverModal
          status={gameState.status}
          onRestart={handleReset}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
