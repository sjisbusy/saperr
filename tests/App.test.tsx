import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi, afterEach } from 'vitest';
import App from '../src/App';
import { SettingsProvider } from '../src/context/SettingsContext';

function renderApp(initialEntries: string[] = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('App: загрузка, ошибка и маршруты', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('показывает ошибку и повторяет запрос при клике на Повторить', async () => {
    const user = userEvent.setup();

    let callCount = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.resolve({ ok: false, status: 500 });
        }
        return Promise.resolve({
          ok: true,
          json: async () => [
            { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
          ],
        });
      }),
    );

    renderApp(['/']);

    await waitFor(() => {
      expect(
        screen.getByText(/Не удалось загрузить уровни/i),
      ).toBeInTheDocument();
    });

    const retryBtn = screen.getByRole('button', { name: /Повторить/i });
    await user.click(retryBtn);

    await waitFor(() => {
      expect(
        screen.getByRole('link', { name: /Новичок/i }),
      ).toBeInTheDocument();
    });
  });

  it('показывает сообщение, если API вернул пустой массив', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      }),
    );

    renderApp(['/']);

    await waitFor(() => {
      expect(screen.getByText(/Ничего не найдено/i)).toBeInTheDocument();
    });
  });

  it('неизвестный адрес — страница 404', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => [] }),
    );

    renderApp(['/no-such-page']);

    expect(
      screen.getByRole('heading', { name: 'Такой страницы нет' }),
    ).toBeInTheDocument();
  });

  it('прямая ссылка на объект в чистой сессии показывает игру', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          id: 'easy',
          name: 'Классический (9x9)',
          width: 9,
          height: 9,
          mines: 10,
        }),
      }),
    );

    renderApp(['/game/easy']);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Классический (9x9)' }),
      ).toBeInTheDocument();
    });

    expect(document.getElementById('game-board')).toBeInTheDocument();
  });
});
