import { MINE_COUNT } from '../constants';

interface Props {
  playerName: string;
  onNameChange: (name: string) => void;
  onReset: () => void;
  flagsCount: number;
  isMuted: boolean;
  onToggleSound: () => void;
}

export function Controls({
  playerName,
  onNameChange,
  onReset,
  flagsCount,
  isMuted,
  onToggleSound,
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
        Флаги: <span>{flagsCount}</span>/<span>{MINE_COUNT}</span>
      </div>
      <button
        id="sound-btn"
        onClick={onToggleSound}
        title="Включить/выключить звук"
      >
        {isMuted ? '🔇' : '🔊'}
      </button>
    </div>
  );
}
