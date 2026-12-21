import { RefObject } from 'react';
import { Link } from 'react-router';
import { Level } from '../types';

interface Props {
  levels: Level[];
  isLoading: boolean;
  isError: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onRetry: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function LevelSelector({
  levels,
  isLoading,
  isError,
  search,
  onSearchChange,
  onRetry,
  inputRef,
}: Props) {
  return (
    <div className="level-selector-wrapper">
      <input
        ref={inputRef}
        type="text"
        placeholder="Поиск уровня..."
        defaultValue={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="level-search"
        aria-label="Поиск уровня"
      />

      {isLoading && (
        <p style={{ color: 'white', textAlign: 'center' }}>
          ⏳ Загрузка уровней...
        </p>
      )}

      {isError && (
        <div style={{ color: '#ff6b6b', textAlign: 'center' }}>
          <p>⚠️ Не удалось загрузить уровни.</p>
          <button onClick={onRetry}>Повторить</button>
        </div>
      )}

      {!isLoading && !isError && levels.length === 0 && (
        <p style={{ color: 'white', textAlign: 'center' }}>
          Ничего не найдено.
        </p>
      )}

      {!isLoading && !isError && levels.length > 0 && (
        <div className="level-buttons">
          {levels.map((level) => (
            <Link
              key={level.id}
              to={`/game/${level.id}`}
              className="difficulty-btn"
            >
              {level.name} ({level.mines} мин)
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
