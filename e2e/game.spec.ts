import { test, expect } from '@playwright/test';

const LEVELS = [
  { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
  { id: 'hard', name: 'Профи', width: 16, height: 16, mines: 40 },
];

test('главный сценарий: выбор уровня и открытие клетки', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByLabel('Поиск уровня')).toBeVisible();
  await page.getByRole('button', { name: /Классический/i }).click();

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
  await expect(page.getByRole('button', { name: /Новичок/i })).toBeVisible();
});

test('быстрый поиск: старые данные не перезаписывают новые', async ({
  page,
}) => {
  let callCount = 0;

  await page.route('**/api/levels**', async (route) => {
    callCount++;
    const url = new URL(route.request().url());
    const search = url.searchParams.get('search') ?? '';

    if (callCount === 1 && search === '') {
      await new Promise((r) => setTimeout(r, 1500));
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(LEVELS),
      });
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([LEVELS[1]]),
    });
  });

  await page.goto('/');

  const searchInput = page.getByLabel('Поиск уровня');
  await searchInput.waitFor();
  await searchInput.fill('Профи');

  await page.waitForTimeout(2000);

  await expect(page.getByRole('button', { name: /Профи/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Новичок/i })).toHaveCount(0);
});
