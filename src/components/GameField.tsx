import { useMemo } from 'react';
import { Board, GameStatus } from '../types';
import { Cell } from './Cell';

interface Props {
  board: Board;
  status: GameStatus;
  onCellClick: (r: number, c: number) => void;
  onFlagClick: (r: number, c: number) => void;
}

export function GameField({ board, status, onCellClick, onFlagClick }: Props) {
  const width = board[0]?.length || 9;
  const cellSize = width > 12 ? 30 : 40;

  const cells = useMemo(() => {
    return board.map((row, r) =>
      row.map((cell, c) => (
        <Cell
          key={`${r}-${c}`}
          cell={cell}
          status={status}
          onClick={() => onCellClick(r, c)}
          onContextMenu={(e) => {
            e.preventDefault();
            onFlagClick(r, c);
          }}
          size={cellSize}
        />
      )),
    );
  }, [board, status, onCellClick, onFlagClick, cellSize]);

  return (
    <div
      id="game-board"
      style={{
        gridTemplateColumns: `repeat(${width}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${board.length}, ${cellSize}px)`,
      }}
    >
      {cells}
    </div>
  );
}
