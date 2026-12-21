import { Level } from './types';
import { isLevelPlayable } from './validation';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function isLevel(item: unknown): item is Level {
  if (item === null || typeof item !== 'object') return false;

  if (
    'id' in item &&
    typeof item.id === 'string' &&
    'name' in item &&
    typeof item.name === 'string' &&
    'width' in item &&
    typeof item.width === 'number' &&
    'height' in item &&
    typeof item.height === 'number' &&
    'mines' in item &&
    typeof item.mines === 'number'
  ) {
    return isLevelPlayable(item.width, item.height, item.mines);
  }

  return false;
}

export async function fetchLevels(
  search: string,
  signal?: AbortSignal,
): Promise<Level[]> {
  const url = new URL(`${API_URL}/api/levels`);
  if (search) url.searchParams.set('search', search);

  const res = await fetch(url.toString(), { signal, cache: 'no-store' });
  if (!res.ok) {
    throw new ApiError('Ошибка загрузки уровней', res.status);
  }

  const data = await res.json();

  if (!Array.isArray(data)) {
    throw new ApiError('Неожиданный формат ответа');
  }

  if (!data.every(isLevel)) {
    throw new ApiError('Неожиданный формат ответа');
  }

  return data;
}

export async function fetchLevelById(
  id: string,
  signal?: AbortSignal,
): Promise<Level> {
  const url = new URL(`${API_URL}/api/levels/${encodeURIComponent(id)}`);

  const res = await fetch(url.toString(), { signal, cache: 'no-store' });

  if (res.status === 404) {
    throw new ApiError('Уровень не найден', 404);
  }

  if (!res.ok) {
    throw new ApiError('Ошибка загрузки уровня', res.status);
  }

  const data = await res.json();

  if (!isLevel(data)) {
    throw new ApiError('Неожиданный формат ответа');
  }

  return data;
}
