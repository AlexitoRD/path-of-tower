import { expect, test } from '@playwright/test';

test('the game boots to a running scene without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');

  // GameScene sets isRunning once it has been created.
  await expect(page.locator('[data-game-running="true"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByText('Gold: 150')).toBeVisible();
  expect(errors).toEqual([]);
});
