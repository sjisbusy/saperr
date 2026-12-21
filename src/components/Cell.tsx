import { memo } from 'react';
import { Cell as CellType, GameStatus } from '../types';

interface Props {
  cell: CellType;
  status: GameStatus;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  size?: number;
}

function getCellContent(cell: CellType, status: GameStatus): string {
  const gameOver = status !== 'playing';
  const isWin = status === 'won';

  if (cell.isOpened) {
    if (cell.isMine) return '💣';
    if (cell.neighborMines > 0) return String(cell.neighborMines);
    return '';
  }
  if (isWin && cell.isMine) return '🚩';
  if (cell.isFlagged) return '🚩';
  if (gameOver && cell.isMine) return '💣';
  return '';
}

function getCellClass(cell: CellType, status: GameStatus): string {
  const gameOver = status !== 'playing';
  const isWin = status === 'won';

  let className = 'klet';

  if (cell.isOpened) {
    className += ' opened';
    if (cell.isMine) {
      className += ' mine';
    }
  } else if (isWin && cell.isMine) {
    className += ' mine-flagged-correctly';
  } else if (cell.isFlagged) {
    if (gameOver) {
      className += cell.isMine
        ? ' mine-flagged-correctly'
        : ' mine-flagged-wrongly';
    }
  } else if (gameOver && cell.isMine) {
    className += ' mine-revealed';
  }

  return className;
}

function CellComponent({
  cell,
  status,
  onClick,
  onContextMenu,
  size = 40,
}: Props) {
  return (
    <div
      className={getCellClass(cell, status)}
      onClick={onClick}
      onContextMenu={onContextMenu}
      data-mines={cell.neighborMines > 0 ? cell.neighborMines : undefined}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {getCellContent(cell, status)}
    </div>
  );
}

export const Cell = memo(CellComponent);
