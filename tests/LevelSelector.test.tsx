import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import { LevelSelector } from '../src/components/LevelSelector';
import { Level } from '../src/types';

const mockLevels: Level[] = [
  { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
  { id: 'hard', name: 'Профи', width: 16, height: 16, mines: 40 },
];

function renderSelector(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe('LevelSelector', () => {
  it('показывает состояние загрузки', () => {
    renderSelector(
      <LevelSelector
        levels={[]}
        isLoading={true}
        isError={false}
        search=""
        onSearchChange={() => {}}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByText(/Загрузка уровней/i)).toBeInTheDocument();
  });

  it('показывает состояние ошибки и кнопку Повторить', () => {
    const onRetryMock = vi.fn();
    renderSelector(
      <LevelSelector
        levels={[]}
        isLoading={false}
        isError={true}
        search=""
        onSearchChange={() => {}}
        onRetry={onRetryMock}
      />,
    );

    expect(
      screen.getByText(/Не удалось загрузить уровни/i),
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /Повторить/i });
    retryBtn.click();
    expect(onRetryMock).toHaveBeenCalledTimes(1);
  });

  it('показывает состояние пусто', () => {
    renderSelector(
      <LevelSelector
        levels={[]}
        isLoading={false}
        isError={false}
        search=""
        onSearchChange={() => {}}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByText(/Ничего не найдено/i)).toBeInTheDocument();
  });

  it('рендерит ссылки уровней с корректным href', () => {
    renderSelector(
      <LevelSelector
        levels={mockLevels}
        isLoading={false}
        isError={false}
        search=""
        onSearchChange={() => {}}
        onRetry={() => {}}
      />,
    );

    const easyLink = screen.getByRole('link', { name: /Новичок/i });
    const hardLink = screen.getByRole('link', { name: /Профи/i });

    expect(easyLink).toBeInTheDocument();
    expect(hardLink).toBeInTheDocument();
    expect(easyLink).toHaveAttribute('href', '/game/easy');
    expect(hardLink).toHaveAttribute('href', '/game/hard');
  });
});
