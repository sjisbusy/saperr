import { useMemo } from 'react';
import { Board } from '../types';
import { Cell } from './Cell';

interface Props {
  board: Board;
  gameOver: boolean;
  isWin: boolean;
  onCellClick: (r: number, c: number) => void;
  onFlagClick: (r: number, c: number) => void;
}

export function GameField({
  board,
  gameOver,
  isWin,
  onCellClick,
  onFlagClick,
}: Props) {
  const cells = useMemo(() => {
    return board.map((row, r) =>
      row.map((cell, c) => (
        <Cell
          key={`${r}-${c}`}
          cell={cell}
          gameOver={gameOver}
          isWin={isWin}
          onClick={() => onCellClick(r, c)}
          onContextMenu={(e) => {
            e.preventDefault();
            onFlagClick(r, c);
          }}
        />
      )),
    );
  }, [board, gameOver, isWin, onCellClick, onFlagClick]);

  return <div id="game-board">{cells}</div>;
}
