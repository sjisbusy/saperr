import { memo } from 'react';
import { Cell as CellType } from '../types';

interface Props {
  cell: CellType;
  gameOver: boolean;
  isWin: boolean;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

function getCellContent(
  cell: CellType,
  gameOver: boolean,
  isWin: boolean,
): string {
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

function getCellClass(
  cell: CellType,
  gameOver: boolean,
  isWin: boolean,
): string {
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
  gameOver,
  isWin,
  onClick,
  onContextMenu,
}: Props) {
  return (
    <div
      className={getCellClass(cell, gameOver, isWin)}
      onClick={onClick}
      onContextMenu={onContextMenu}
      data-mines={cell.neighborMines > 0 ? cell.neighborMines : undefined}
    >
      {getCellContent(cell, gameOver, isWin)}
    </div>
  );
}

export const Cell = memo(CellComponent);
