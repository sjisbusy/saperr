import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LevelSelector } from '../src/components/LevelSelector';
import { Level } from '../src/types';

const mockLevels: Level[] = [
  { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
  { id: 'hard', name: 'Профи', width: 16, height: 16, mines: 40 },
];

describe('LevelSelector', () => {
  it('показывает состояние загрузки', () => {
    render(
      <LevelSelector
        levels={[]}
        isLoading={true}
        isError={false}
        selectedLevelId={null}
        search=""
        onSearchChange={() => {}}
        onSelectLevel={() => {}}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByText(/Загрузка уровней/i)).toBeInTheDocument();
  });

  it('показывает состояние ошибки и кнопку Повторить', () => {
    const onRetryMock = vi.fn();
    render(
      <LevelSelector
        levels={[]}
        isLoading={false}
        isError={true}
        selectedLevelId={null}
        search=""
        onSearchChange={() => {}}
        onSelectLevel={() => {}}
        onRetry={onRetryMock}
      />,
    );

    expect(
      screen.getByText(/Не удалось загрузить уровни/i),
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /Повторить/i });
    fireEvent.click(retryBtn);
    expect(onRetryMock).toHaveBeenCalledTimes(1);
  });

  it('показывает состояние пусто', () => {
    render(
      <LevelSelector
        levels={[]}
        isLoading={false}
        isError={false}
        selectedLevelId={null}
        search=""
        onSearchChange={() => {}}
        onSelectLevel={() => {}}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByText(/Ничего не найдено/i)).toBeInTheDocument();
  });

  it('рендерит кнопки уровней и вызывает onSelectLevel при клике', () => {
    const onSelectMock = vi.fn();
    render(
      <LevelSelector
        levels={mockLevels}
        isLoading={false}
        isError={false}
        selectedLevelId="easy"
        search=""
        onSearchChange={() => {}}
        onSelectLevel={onSelectMock}
        onRetry={() => {}}
      />,
    );

    const easyBtn = screen.getByRole('button', { name: /Новичок/i });
    const hardBtn = screen.getByRole('button', { name: /Профи/i });

    expect(easyBtn).toBeInTheDocument();
    expect(hardBtn).toBeInTheDocument();

    expect(easyBtn).toHaveClass('active');

    fireEvent.click(hardBtn);
    expect(onSelectMock).toHaveBeenCalledWith('hard');
  });
});
