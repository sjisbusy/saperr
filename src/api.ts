import { Level } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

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
  return data as Level[];
}
