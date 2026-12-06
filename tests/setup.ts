import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

vi.stubGlobal(
  'fetch',
  vi.fn().mockRejectedValue(new Error('Fetch is not mocked in tests!')),
);
