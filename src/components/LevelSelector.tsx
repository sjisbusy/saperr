import { Level } from '../types';

interface Props {
  levels: Level[];
  isLoading: boolean;
  isError: boolean;
  selectedLevelId: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectLevel: (levelId: string) => void;
  onRetry: () => void;
}

export function LevelSelector({
  levels,
  isLoading,
  isError,
  selectedLevelId,
  search,
  onSearchChange,
  onSelectLevel,
  onRetry,
}: Props) {
  return (
    <div className="level-selector-wrapper">
      <input
        type="text"
        placeholder="Поиск уровня..."
        value={search}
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
            <button
              key={level.id}
              onClick={() => onSelectLevel(level.id)}
              className={
                selectedLevelId === level.id
                  ? 'difficulty-btn active'
                  : 'difficulty-btn'
              }
            >
              {level.name} ({level.mines} мин)
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
