interface Props {
  playerName: string;
  onNameChange: (name: string) => void;
  onReset: () => void;
  flagsCount: number;
  isMuted: boolean;
  onToggleSound: () => void;
  maxMines: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Controls({
  playerName,
  onNameChange,
  onReset,
  flagsCount,
  isMuted,
  onToggleSound,
  maxMines,
  theme,
  onToggleTheme,
}: Props) {
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.substring(0, 15);
    onNameChange(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <div id="menu">
      <input
        type="text"
        id="player-name"
        placeholder="Имя игрока"
        maxLength={15}
        value={playerName}
        onChange={handleNameChange}
        onKeyDown={handleKeyDown}
      />
      <button id="reset-btn" onClick={onReset}>
        Новая Игра
      </button>
      <div id="mines-counter">
        Флаги: <span>{flagsCount}</span>/<span>{maxMines}</span>
      </div>
      <button
        id="sound-btn"
        onClick={onToggleSound}
        title="Включить/выключить звук"
      >
        {isMuted ? '🔇' : '🔊'}
      </button>
      <button id="theme-btn" onClick={onToggleTheme} title="Сменить тему">
        {theme === 'light' ? '🌙' : '☀️'}
      </button>
    </div>
  );
}
