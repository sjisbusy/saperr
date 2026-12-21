import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchLevels, fetchLevelById, ApiError } from '../src/api';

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

describe('API партнёра: уровень по id', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('успешно загружает уровень по id', async () => {
    const mockLevel = {
      id: 'easy',
      name: 'Новичок',
      width: 9,
      height: 9,
      mines: 10,
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockLevel,
      }),
    );
    const level = await fetchLevelById('easy');
    expect(level).toEqual(mockLevel);
  });

  it('404 — уровень удалён (ApiError со status 404)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      }),
    );

    const err = await fetchLevelById('hard').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(404);
  });

  it('500 — ошибка загрузки уровня', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    );
    await expect(fetchLevelById('easy')).rejects.toThrow(
      'Ошибка загрузки уровня',
    );
  });

  it('неожиданный формат ответа уровня', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ hello: 'world' }),
      }),
    );
    await expect(fetchLevelById('easy')).rejects.toThrow(
      'Неожиданный формат ответа',
    );
  });
});
