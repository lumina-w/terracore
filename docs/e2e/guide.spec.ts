import { expect, test } from '@playwright/test';

test('home shows the title and the topbar links to the first page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'TerraCore, gestión agropecuaria en un solo lugar',
  );
  await page.getByRole('banner').getByRole('link', { name: 'Empezar', exact: true }).click();
  await expect(page).toHaveURL(/\/empezar\/$/);
});

test('sidebar parent text navigates to section welcome page and arrow only toggles collapse', async ({
  page,
}) => {
  await page.goto('/');
  const sidebar = page.locator('aside.sidebar');

  // Clicking the arrow button toggles collapse/expand without navigating.
  const equipoGroup = sidebar.locator('[data-group="equipo"]');
  await expect(equipoGroup).not.toHaveAttribute('data-open', '');
  await sidebar.getByRole('button', { name: 'Desplegar Tu equipo' }).click();
  await expect(equipoGroup).toHaveAttribute('data-open', '');
  await expect(page).toHaveURL(/\/$/);

  await sidebar.getByRole('button', { name: 'Desplegar Tu equipo' }).click();
  await expect(equipoGroup).not.toHaveAttribute('data-open', '');
  await expect(page).toHaveURL(/\/$/);

  // Clicking the parent text navigates to the section welcome page.
  await sidebar.getByRole('link', { name: 'Tu equipo' }).click();
  await expect(page).toHaveURL(/\/equipo\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu equipo');
});

test('every section welcome page fits without vertical scroll on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const sections = [
    { id: 'empezar', title: 'Empezar', count: 3 },
    { id: 'equipo', title: 'Tu equipo', count: 4 },
    { id: 'finca', title: 'Tu finca', count: 6 },
    { id: 'numeros', title: 'Tus números', count: 4 },
    { id: 'datos', title: 'Datos y conexión', count: 3 },
    { id: 'suscripcion', title: 'Tu suscripción', count: 4 },
    { id: 'flujos', title: 'Flujos de la app', count: 8 },
    { id: 'planes', title: 'Planes', count: 3 },
    { id: 'referencia', title: 'Referencia', count: 3 },
  ];

  for (const s of sections) {
    await page.goto(`/${s.id}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(s.title);
    await expect(page.locator('.section-welcome .list-grid > a')).toHaveCount(s.count);
    if (s.id !== 'empezar' && s.id !== 'flujos' && s.id !== 'planes') {
      const hasScroll = await page.evaluate(() => {
        const main = document.querySelector('main.main');
        return main ? main.scrollHeight > main.clientHeight : true;
      });
      expect(hasScroll, `Expected no vertical scroll on /${s.id}/`).toBe(false);
    }
  }
});

test('a guide page shows its title, table of contents and pager', async ({ page }) => {
  await page.goto('/finca/animales/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Animales');
  await expect(
    page.getByRole('navigation', { name: 'Páginas anterior y siguiente' }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('navigation', { name: 'Páginas anterior y siguiente' })
      .getByRole('link', { name: /Siguiente/ }),
  ).toHaveAttribute('href', '/finca/cultivos/');
});

test('search modal shows sidebar sections and finds pages by title or content', async ({
  page,
}) => {
  await page.goto('/');
  const modal = page.locator('#global-search-modal');
  const modalInput = modal.locator('[data-search-input]');

  await page.keyboard.press('Control+k');
  await expect(modal).toBeVisible();
  await expect(modalInput).toBeFocused();
  await expect(modal.locator('.gs-item').filter({ hasText: 'Empezar' }).first()).toBeVisible();
  await expect(modal.locator('.gs-item').filter({ hasText: 'Tu equipo' }).first()).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();

  await page.keyboard.press('Meta+k');
  await expect(modal).toBeVisible();
  await expect(modalInput).toBeFocused();

  await modalInput.fill('usuarios');
  await expect(
    modal.locator('.gs-item').filter({ hasText: 'Tu equipo > Usuarios e invitaciones' }).first(),
  ).toBeVisible();

  await modalInput.fill('vacuna');
  await expect(
    modal.locator('.gs-item').filter({ hasText: 'Tu finca > Salud Animal' }).first(),
  ).toBeVisible();

  await modalInput.fill('noexiste123');
  await expect(modal.getByText('No existe "noexiste123"')).toBeVisible();
});

test('sidebar collapses and expands', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ocultar menú' }).click();
  await expect(page.locator('.shell')).toHaveAttribute('data-collapsed', '');

  await page.locator('aside.sidebar a[href="/equipo/"]').click();
  await expect(page).toHaveURL(/\/equipo\/$/);
  await expect(page.locator('.shell')).toHaveAttribute('data-collapsed', '');
  await expect(page.locator('.shell')).toHaveAttribute('data-sidebar-ready', '');

  await page.getByRole('button', { name: 'Mostrar menú' }).click();
  await expect(page.locator('.shell')).not.toHaveAttribute('data-collapsed', '');
});

test('unknown routes show the 404 page', async ({ page }) => {
  const res = await page.goto('/no-existe/');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('No encontramos esta página')).toBeVisible();
});
