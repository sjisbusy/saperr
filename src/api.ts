import { Level } from './types';
import { isLevelPlayable } from './validation';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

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

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) {
    throw new Error('Ошибка загрузки уровней');
  }

  const data = await res.json();

  if (!Array.isArray(data)) {
    throw new Error('Неожиданный формат ответа');
  }

  const validLevels = data.filter(isLevel);

  return validLevels;
}
