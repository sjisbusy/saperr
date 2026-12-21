import { test, expect } from '@playwright/test';

const LEVELS = [
  { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
  { id: 'hard', name: 'Профи', width: 16, height: 16, mines: 40 },
];

async function mockApi(page: import('@playwright/test').Page) {
  await page.route('**/api/levels**', (route) => {
    const url = new URL(route.request().url());
    const match = url.pathname.match(/\/api\/levels\/(.+)$/);

    if (match) {
      const id = decodeURIComponent(match[1]);
      const level = LEVELS.find((l) => l.id === id);
      if (!level) {
        return route.fulfill({ status: 404, body: 'Not found' });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(level),
      });
    }

    const search = (url.searchParams.get('search') ?? '').toLowerCase();
    const filtered = search
      ? LEVELS.filter((l) => l.name.toLowerCase().includes(search))
      : LEVELS;

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(filtered),
    });
  });
}

test('главный сценарий: выбор уровня и открытие клетки', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  await expect(page.getByLabel('Поиск уровня')).toBeVisible();
  await page.getByRole('link', { name: /Новичок/i }).click();

  const board = page.locator('#game-board');
  await expect(board).toBeVisible();

  const firstCell = board.locator('.klet').first();
  await firstCell.click();
  await expect(firstCell).toHaveClass(/opened/);
});

test('показывает ошибку и позволяет повторить загрузку', async ({ page }) => {
  let callCount = 0;

  await page.route('**/api/levels**', (route) => {
    callCount++;
    if (callCount === 1) {
      return route.fulfill({ status: 500, body: 'Server Error' });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(LEVELS),
    });
  });

  await page.goto('/');
  await expect(page.getByText(/Не удалось загрузить уровни/i)).toBeVisible();

  await page.getByRole('button', { name: /Повторить/i }).click();
  await expect(page.getByRole('link', { name: /Новичок/i })).toBeVisible();
});

test('быстрый посимвольный поиск: старые данные не перезаписывают новые', async ({
  page,
}) => {
  await page.route('**/api/levels**', async (route) => {
    const url = new URL(route.request().url());
    const search = url.searchParams.get('search') ?? '';

    if (search === '') {
      await new Promise((r) => setTimeout(r, 1500));
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(LEVELS),
      });
    }

    if (search === 'Профи') {
      await new Promise((r) => setTimeout(r, 50));
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([LEVELS[1]]),
      });
    }

    await new Promise((r) => setTimeout(r, 300));
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(LEVELS),
    });
  });

  await page.goto('/');

  const searchInput = page.getByLabel('Поиск уровня');
  await searchInput.waitFor();

  await searchInput.type('Профи', { delay: 50 });

  await expect(page.getByRole('link', { name: /Профи/i })).toBeVisible({
    timeout: 3000,
  });

  await expect(page.getByRole('link', { name: /Новичок/i })).toHaveCount(0);

  await expect
    .poll(
      async () => {
        return await page.getByRole('link', { name: /Новичок/i }).count();
      },
      { timeout: 3000 },
    )
    .toBe(0);
});

test('сценарий 1: Назад из объекта сохраняет условия поиска, Вперёд -- снова объект', async ({
  page,
}) => {
  await mockApi(page);
  await page.goto('/');

  const searchInput = page.getByLabel('Поиск уровня');
  await searchInput.waitFor();

  await searchInput.type('Профи', { delay: 30 });

  const profiLink = page.getByRole('link', { name: /Профи/i });
  await expect(profiLink).toBeVisible();
  await profiLink.click();

  await expect(page).toHaveURL(/\/game\/hard$/);
  await expect(page.locator('#game-board')).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/\?search=/);
  const urlAfterBack = page.url();
  expect(decodeURIComponent(urlAfterBack)).not.toContain('search=Проф&');
  expect(decodeURIComponent(urlAfterBack)).not.toMatch(/search=Проф$/);

  await expect(page.getByLabel('Поиск уровня')).toHaveValue('Профи');
  await expect(page.getByRole('link', { name: /Профи/i })).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/game\/hard$/);
  await expect(page.locator('#game-board')).toBeVisible();
});

test('сценарий 2: прямая ссылка на объект в чистой сессии и reload', async ({
  page,
}) => {
  await mockApi(page);

  await page.goto('/game/easy');

  await expect(page.getByRole('heading', { name: /Новичок/i })).toBeVisible();
  await expect(page.locator('#game-board')).toBeVisible();

  await page.reload();

  await expect(page.getByRole('heading', { name: /Новичок/i })).toBeVisible();
  await expect(page.locator('#game-board')).toBeVisible();
});

test('неизвестный адрес -- страница 404 и переход в каталог', async ({
  page,
}) => {
  await page.goto('/no-such-page');

  await expect(
    page.getByRole('heading', { name: 'Такой страницы нет' }),
  ).toBeVisible();

  await page.getByRole('link', { name: /В каталог уровней/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByLabel('Поиск уровня')).toBeVisible();
});

test('удалённый объект (404 от API) -- понятное сообщение и ссылка в каталог', async ({
  page,
}) => {
  await page.route('**/api/levels/hard', (route) =>
    route.fulfill({ status: 404, body: 'Not found' }),
  );

  await page.goto('/game/hard');

  await expect(
    page.getByRole('heading', { name: 'Уровень не найден' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Вернуться в каталог/i }),
  ).toBeVisible();
});

test('временная ошибка на объекте -- Повторить по тому же адресу', async ({
  page,
}) => {
  let calls = 0;

  await page.route('**/api/levels/easy', (route) => {
    calls++;
    if (calls === 1) {
      return route.fulfill({ status: 500, body: 'Server Error' });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(LEVELS[0]),
    });
  });

  await page.goto('/game/easy');

  await expect(
    page.getByRole('heading', { name: 'Ошибка загрузки уровня' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Повторить' }).click();

  await expect(page.locator('#game-board')).toBeVisible();
  await expect(page).toHaveURL(/\/game\/easy$/);
});

test('ссылка на объект открывается в новой вкладке (href и исходная вкладка остаётся)', async ({
  page,
  context,
}) => {
  await mockApi(page);
  await page.goto('/');

  const link = page.getByRole('link', { name: /Новичок/i });
  const href = await link.getAttribute('href');
  expect(href).toBe('/game/easy');

  await context.route('**/api/levels**', (route) => {
    const url = new URL(route.request().url());
    const match = url.pathname.match(/\/api\/levels\/(.+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const level = LEVELS.find((l) => l.id === id);
      if (!level) return route.fulfill({ status: 404, body: 'Not found' });
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(level),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(LEVELS),
    });
  });

  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    link.click({ modifiers: ['Control'] }),
  ]);

  await newPage.waitForLoadState();
  await expect(newPage).toHaveURL(/\/game\/easy$/);

  await expect(page).toHaveURL(/\/$/);
});

test('сервер недоступен, но есть сохранение -- можно продолжить игру', async ({
  page,
}) => {
  await page.addInitScript(() => {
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
  });

  await page.route('**/api/levels**', (route) =>
    route.fulfill({ status: 500, body: 'Server Error' }),
  );

  await page.goto('/');
  await expect(
    page.getByRole('link', { name: /Продолжить сохранённую игру/i }),
  ).toBeVisible();
  await page
    .getByRole('link', { name: /Продолжить сохранённую игру/i })
    .click();
  await expect(page).toHaveURL(/\/game\/easy$/);
  await expect(page.locator('#game-board')).toBeVisible();

  await expect(page.getByRole('button', { name: /Повторить/i })).toBeVisible();
});

test('переход easy → hard не перезаписывает сохранение чужим состоянием', async ({
  page,
}) => {
  await mockApi(page);
  await page.goto('/game/easy');

  await expect(page.getByRole('heading', { name: /Новичок/i })).toBeVisible();
  const board = page.locator('#game-board');
  await board.locator('.klet').first().click();

  await page.getByRole('link', { name: /К каталогу/i }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole('link', { name: /Профи/i }).click();
  await expect(page).toHaveURL(/\/game\/hard$/);
  await expect(page.getByRole('heading', { name: /Профи/i })).toBeVisible();

  const saved = await page.evaluate(() => {
    return localStorage.getItem('minesweeper_save_v2');
  });
  expect(saved).not.toBeNull();
  const parsed = JSON.parse(saved!) as {
    levelId: string;
    state: { width: number; height: number; mines: number };
  };
  expect(parsed.levelId).toBe('hard');
  expect(parsed.state.width).toBe(16);
  expect(parsed.state.height).toBe(16);
  expect(parsed.state.mines).toBe(40);
});

test('изменённый партнёром уровень + сохранение: баннер, прогресс не теряется молча', async ({
  page,
}) => {
  await page.addInitScript(() => {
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
  });

  await page.route('**/api/levels/easy', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'easy',
        name: 'Новичок',
        width: 10,
        height: 10,
        mines: 15,
      }),
    }),
  );

  await page.goto('/game/easy');

  await expect(
    page.getByText(/Партнёр изменил параметры уровня/i),
  ).toBeVisible();
  await expect(page.locator('#game-board')).toBeVisible();
});
