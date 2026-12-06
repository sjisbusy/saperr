import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchLevels } from '../src/api';

describe('API партнёра', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('успешно загружает уровни', async () => {
    const mockLevels = [
      { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockLevels,
      }),
    );
    const levels = await fetchLevels('');
    expect(levels).toEqual(mockLevels);
  });

  it('кидает ошибку при ответе 500', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    );
    await expect(fetchLevels('')).rejects.toThrow('Ошибка загрузки уровней');
  });

  it('не падает, если ответ не массив (неожиданный формат)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ hello: 'world' }),
      }),
    );

    await expect(fetchLevels('')).rejects.toThrow('Неожиданный формат ответа');
  });

  it('кидает понятную ошибку при сетевом сбое', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    );
    await expect(fetchLevels('')).rejects.toThrow();
  });
});
