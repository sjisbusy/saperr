import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import { fetchLevelById, ApiError } from '../api';
import { useGame } from '../hooks/useGame';
import { Controls } from '../components/Controls';
import { GameField } from '../components/GameField';
import { GameOverModal } from '../components/GameOverModal';
import { useSettings } from '../context/useSettings';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLayoutContext } from './layout-context';
import { Level } from '../types';
import { loadGameFromStorage } from '../storage';
import {
  playClickSound,
  playFlagSound,
  playExplosionSound,
  playWinSound,
  playButtonSound,
  playRevealAreaSound,
} from '../sound';

function ActiveGame({ level }: { level: Level }) {
  const { settings, updateSettings } = useSettings();
  const { setGameEffect } = useLayoutContext();

  const handleCellOpened = useCallback(
    (cell: { neighborMines: number; isMine: boolean }) => {
      if (cell.neighborMines === 0) playRevealAreaSound();
      else playClickSound();
    },
    [],
  );

  const { gameState, flagsCount, handleCellClick, handleFlagClick, resetGame } =
    useGame({
      levelId: level.id,
      width: level.width,
      height: level.height,
      mines: level.mines,
      enabled: true,
      onCellOpened: handleCellOpened,
    });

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

  useEffect(() => {
    if (gameState.status === 'lost') setGameEffect('lost');
    else if (gameState.status === 'won') setGameEffect('won');
    else setGameEffect(null);
    return () => setGameEffect(null);
  }, [gameState.status, setGameEffect]);

  const handleReset = () => {
    resetGame();
    playButtonSound();
    setShowModal(false);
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

  return (
    <>
      <Controls
        playerName={settings.playerName}
        onNameChange={(name) => updateSettings({ playerName: name })}
        onReset={handleReset}
        flagsCount={flagsCount}
        maxMines={gameState.mines}
      />

      <GameField
        board={gameState.board}
        status={gameState.status}
        onCellClick={onCellClick}
        onFlagClick={onFlagClick}
      />

      {showModal && (
        <GameOverModal
          status={gameState.status}
          onRestart={handleReset}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}

export function GamePage() {
  const { levelId } = useParams<{ levelId: string }>();

  const {
    data: level,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['level', levelId],
    queryFn: ({ signal }) => {
      if (!levelId) throw new ApiError('Уровень не указан', 404);
      return fetchLevelById(levelId, signal);
    },
    enabled: Boolean(levelId),
    retry: false,
  });

  usePageTitle(level ? `Игра: ${level.name}` : 'Игра');

  if (isLoading) {
    return (
      <div className="page game-page">
        <h1 tabIndex={-1}>Загрузка уровня…</h1>
        <p className="game-loading">⏳ Загрузка уровня…</p>
      </div>
    );
  }

  if (isError || !level) {
    const notFound =
      isError && error instanceof ApiError && error.status === 404;

    const saved = levelId ? loadGameFromStorage(levelId) : null;

    if (saved) {
      const savedLevel: Level = {
        id: levelId as string,
        name: 'Сохранённая игра',
        width: saved.width,
        height: saved.height,
        mines: saved.mines,
      };

      return (
        <div className="page game-page">
          <div className="level-removed-banner">
            <span>
              {notFound
                ? 'Уровень удалён у партнёра, но у вас есть сохранённая партия.'
                : 'Сервер недоступен, но у вас есть сохранённая партия.'}
            </span>
            {!notFound && (
              <button
                type="button"
                onClick={() => refetch()}
                title="Повторить загрузку уровня"
              >
                Повторить
              </button>
            )}
          </div>
          <h1 tabIndex={-1}>{savedLevel.name}</h1>

          <ActiveGame key={`saved-${savedLevel.id}`} level={savedLevel} />

          <Link to="/" className="back-link">
            ← К каталогу уровней
          </Link>
        </div>
      );
    }

    if (notFound) {
      return (
        <div className="page game-page">
          <h1 tabIndex={-1}>Уровень не найден</h1>
          <p className="game-error">
            Этот уровень больше недоступен (возможно, партнёр его удалил).
          </p>
          <Link to="/" className="back-link">
            ← Вернуться в каталог
          </Link>
        </div>
      );
    }

    return (
      <div className="page game-page">
        <h1 tabIndex={-1}>Ошибка загрузки уровня</h1>
        <p className="game-error">⚠️ Не удалось загрузить уровень.</p>
        <button onClick={() => refetch()}>Повторить</button>
        <Link to="/" className="back-link">
          ← Вернуться в каталог
        </Link>
      </div>
    );
  }

  return <LevelLoaded key={level.id} level={level} />;
}

function LevelLoaded({ level }: { level: Level }) {
  const savedForLevel = loadGameFromStorage(level.id);
  const savedMismatch =
    savedForLevel !== null &&
    (savedForLevel.width !== level.width ||
      savedForLevel.height !== level.height ||
      savedForLevel.mines !== level.mines);

  const [showChangedBanner, setShowChangedBanner] = useState(savedMismatch);

  return (
    <div className="page game-page">
      <h1 tabIndex={-1}>{level.name}</h1>

      {showChangedBanner && (
        <div className="level-removed-banner">
          <span>
            Партнёр изменил параметры уровня. Старая партия не совместима с
            новыми размерами — начинаем заново.
          </span>
          <button
            type="button"
            onClick={() => setShowChangedBanner(false)}
            title="Скрыть сообщение"
          >
            Понятно
          </button>
        </div>
      )}

      <ActiveGame key={level.id} level={level} />

      <Link to="/" className="back-link">
        ← К каталогу уровней
      </Link>
    </div>
  );
}
