import { useLayoutEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LevelSelector } from '../components/LevelSelector';
import { fetchLevels } from '../api';
import { Level } from '../types';
import { usePageTitle } from '../hooks/usePageTitle';
import { loadAnySavedGame } from '../storage';

export function LevelsPage() {
  usePageTitle('Каталог уровней');

  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';

  const inputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    if (el.value !== urlSearch) {
      el.value = urlSearch;
    }
  }, [urlSearch]);

  const {
    data: levels,
    isLoading,
    isError,
    refetch,
  } = useQuery<Level[]>({
    queryKey: ['levels', urlSearch],
    queryFn: ({ signal }) => fetchLevels(urlSearch, signal),
    retry: false,
  });

  const handleSearchChange = (value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set('search', value);
        else next.delete('search');
        return next;
      },
      { replace: true },
    );
  };

  const saved = loadAnySavedGame();
  const canContinueSaved =
    Boolean(saved) && (isError || (!isLoading && (levels?.length ?? 0) === 0));

  return (
    <div className="page levels-page">
      <h1 tabIndex={-1}>Каталог уровней</h1>

      {canContinueSaved && saved && (
        <div className="continue-saved">
          <Link to={`/game/${saved.levelId}`} className="nav-link active">
            Продолжить сохранённую игру
          </Link>
        </div>
      )}

      <LevelSelector
        levels={levels ?? []}
        isLoading={isLoading}
        isError={isError}
        search={urlSearch}
        onSearchChange={handleSearchChange}
        onRetry={() => refetch()}
        inputRef={inputRef}
      />
    </div>
  );
}
