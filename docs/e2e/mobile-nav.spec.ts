import { expect, test } from '@playwright/test';

test('the menu opens a sheet with the pages and closes with Escape', async ({ page }) => {
  await page.goto('/finca/animales/');
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  const sheet = page.getByRole('dialog', { name: 'Menú de la guía' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('link', { name: 'Salud Animal' }).click();
  await expect(page).toHaveURL(/\/finca\/salud-animal\/$/);
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
});
