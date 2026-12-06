import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, afterEach } from 'vitest';
import App from '../src/App';

describe('App: загрузка и ошибка', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('показывает ошибку и повторяет запрос при клике на Повторить', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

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

    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Не удалось загрузить уровни/i),
      ).toBeInTheDocument();
    });

    const retryBtn = screen.getByRole('button', { name: /Повторить/i });
    await user.click(retryBtn);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Новичок/i }),
      ).toBeInTheDocument();
    });
  });

  it('показывает сообщение, если API вернул пустой массив', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      }),
    );

    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Ничего не найдено/i)).toBeInTheDocument();
    });
  });
});
