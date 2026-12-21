import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import App from '../src/App';
import { SettingsProvider } from '../src/context/SettingsContext';

function renderAt(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const EASY = {
  id: 'easy',
  name: 'Классический (9x9)',
  width: 9,
  height: 9,
  mines: 10,
};

const HARD = {
  id: 'hard',
  name: 'Большой (16x16)',
  width: 16,
  height: 16,
  mines: 40,
};

function seedSavedEasy() {
  localStorage.setItem(
    'minesweeper_save_v2',
    JSON.stringify({
      levelId: 'easy',
      state: {
        board: Array.from({ length: 9 }, () =>
          Array.from({ length: 9 }, () => ({
            isMine: false,
            isOpened: false,
            isFlagged: false,
            neighborMines: 0,
          })),
        ),
        width: 9,
        height: 9,
        mines: 10,
        firstClick: false,
        status: 'playing',
      },
    }),
  );
}

function mockLevelsApi(
  levels: Array<typeof EASY>,
  onCall?: (url: string) => void,
) {
  const fn = vi.fn().mockImplementation((input: string) => {
    onCall?.(input);
    const url = new URL(input, 'http://localhost');
    const match = url.pathname.match(/\/api\/levels\/(.+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const level = levels.find((l) => l.id === id);
      if (!level) return Promise.resolve({ ok: false, status: 404 });
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => level,
      });
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => levels,
    });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('Регрессии по ТЗ 4/5', () => {
  it('переход /game/easy → /game/hard не перезаписывает сохранение чужим состоянием', async () => {
    const user = userEvent.setup();
    mockLevelsApi([EASY, HARD]);

    renderAt('/game/easy');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: EASY.name }),
      ).toBeInTheDocument();
    });

    const board = document.getElementById('game-board');
    expect(board).not.toBeNull();
    const firstCell = board!.querySelector('.klet') as HTMLElement;
    await user.click(firstCell);

    await user.click(screen.getByRole('link', { name: /К каталогу/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Каталог уровней/i }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: /Большой/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: HARD.name }),
      ).toBeInTheDocument();
    });

    await waitFor(() => {
      const raw = localStorage.getItem('minesweeper_save_v2');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!) as {
        levelId: string;
        state: { width: number; height: number; mines: number };
      };
      expect(parsed.levelId).toBe('hard');
      expect(parsed.state.width).toBe(16);
      expect(parsed.state.height).toBe(16);
      expect(parsed.state.mines).toBe(40);
    });
  });

  it('изменённый партнёром уровень + сохранение: показан баннер, прогресс не теряется молча', async () => {
    seedSavedEasy();

    const CHANGED = {
      ...EASY,
      width: 10,
      height: 10,
      mines: 15,
    };
    mockLevelsApi([CHANGED]);

    renderAt('/game/easy');

    await waitFor(() => {
      expect(
        screen.getByText(/Партнёр изменил параметры уровня/i),
      ).toBeInTheDocument();
    });

    expect(document.getElementById('game-board')).toBeInTheDocument();
  });

  it('500 + сохранение: в баннере есть кнопка «Повторить», клик повторяет запрос', async () => {
    const user = userEvent.setup();
    seedSavedEasy();

    let calls = 0;
    const fetchMock = vi.fn().mockImplementation(() => {
      calls++;
      return Promise.resolve({ ok: false, status: 500 });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderAt('/game/easy');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Сохранённая игра' }),
      ).toBeInTheDocument();
    });

    const retryBtn = screen.getByRole('button', { name: /Повторить/i });
    expect(retryBtn).toBeInTheDocument();

    const callsBefore = calls;
    await user.click(retryBtn);

    await waitFor(() => {
      expect(calls).toBeGreaterThan(callsBefore);
    });
  });

  it('повреждённые настройки в localStorage: нет ошибок в консоли, приложение работает', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    localStorage.setItem(
      'minesweeper_settings',
      JSON.stringify({
        theme: 123,
        soundEnabled: 'yes',
        playerName: null,
      }),
    );

    mockLevelsApi([EASY]);

    renderAt('/');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Каталог уровней/i }),
      ).toBeInTheDocument();
    });

    expect(errorSpy).not.toHaveBeenCalled();

    expect(warnSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});
