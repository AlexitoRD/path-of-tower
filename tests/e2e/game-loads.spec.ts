import { expect, test } from '@playwright/test';

test('the game boots to a running scene without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');

  // GameScene sets isRunning once it has been created.
  await expect(page.locator('[data-game-running="true"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByText('Gold: 150')).toBeVisible();
  await expect(page.getByText('Wave 0')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start wave 1' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('?map=N opens that map and the HUD and panel leave the canvas uncovered', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?map=7');
  await expect(page.getByText('Map 7')).toBeVisible();
  await expect(page.locator('[data-game-running="true"]')).toBeVisible();

  const canvas = (await page.locator('canvas').boundingBox())!;
  const hud = (await page.getByText('Map 7').locator('..').boundingBox())!;
  const panel = (await page.getByText('Archer').locator('../..').boundingBox())!;
  expect(hud.y + hud.height).toBeLessThanOrEqual(canvas.y + 1);
  expect(panel.y).toBeGreaterThanOrEqual(canvas.y + canvas.height - 1);

  await page.goto('/?map=99');
  await expect(page.getByText('Map 1', { exact: true })).toBeVisible();
});

// One map per theme: grassland, autumn forest, desert, snow.
for (const map of [1, 4, 7, 9]) {
  test(`map ${map} draws its scenery without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto(`/?map=${map}`);
    await expect(page.locator('[data-game-running="true"]')).toBeVisible();
    await expect(page.locator('canvas')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
