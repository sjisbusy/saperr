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

const LEVEL = {
  id: 'easy',
  name: 'Классический (9x9)',
  width: 9,
  height: 9,
  mines: 10,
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

describe('Маршруты и шаринг', () => {
  it('прямая ссылка на удалённый объект (404) — понятное сообщение и ссылка в каталог', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 404 }),
    );

    renderAt('/game/removed');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Уровень не найден' }),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole('link', { name: /Вернуться в каталог/i }),
    ).toHaveAttribute('href', '/');
  });

  it('временная ошибка на объекте — Повторить по тому же адресу', async () => {
    const user = userEvent.setup();
    let call = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => {
        call++;
        if (call === 1) return Promise.resolve({ ok: false, status: 500 });
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => LEVEL,
        });
      }),
    );

    renderAt('/game/easy');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Ошибка загрузки уровня' }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Повторить' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: LEVEL.name }),
      ).toBeInTheDocument();
    });
    expect(document.getElementById('game-board')).toBeInTheDocument();
  });

  it('прямой заход с ?search= инициализирует поле поиска и запрос', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [LEVEL],
    });
    vi.stubGlobal('fetch', fetchMock);

    renderAt('/?search=Классический');

    const searchInput = await screen.findByLabelText('Поиск уровня');
    expect(searchInput).toHaveValue('Классический');

    await waitFor(() => {
      expect(
        screen.getByRole('link', { name: /Классический/i }),
      ).toBeInTheDocument();
    });

    const calledUrl = (fetchMock.mock.calls[0]?.[0] as string) ?? '';
    expect(calledUrl).toContain('search=');
    expect(decodeURIComponent(calledUrl)).toContain('Классический');
  });

  it('ввод в поиск обновляет адрес и запрос', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [LEVEL],
    });
    vi.stubGlobal('fetch', fetchMock);

    renderAt('/');

    const searchInput = await screen.findByLabelText('Поиск уровня');
    await user.type(searchInput, 'Клас');

    await waitFor(() => {
      const calledUrl = (fetchMock.mock.calls.at(-1)?.[0] as string) ?? '';
      expect(decodeURIComponent(calledUrl)).toContain('search=Клас');
    });
  });

  it('при ошибке сервера и наличии сохранения можно продолжить игру', async () => {
    seedSavedEasy();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );

    renderAt('/game/easy');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Сохранённая игра' }),
      ).toBeInTheDocument();
    });
    expect(document.getElementById('game-board')).toBeInTheDocument();
  });

  it('при ошибке загрузки каталога и наличии сохранения показывает «Продолжить сохранённую игру»', async () => {
    seedSavedEasy();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );

    renderAt('/');

    await waitFor(() => {
      expect(
        screen.getByRole('link', { name: /Продолжить сохранённую игру/i }),
      ).toBeInTheDocument();
    });
  });
});
