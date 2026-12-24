/**
 * The team adds a workshop on one page: no date yet, then a date.
 *
 * Env: AUTH_TEST_USER_* + AUTH_TEST_ADMIN_*
 */

import { test, expect } from '@playwright/test';
import {
  getRequesterCredentials,
  hasDualPersonaCredentials,
  loginWithCredentials,
} from './helpers/auth';

test.describe('Workshop creation journey', () => {
  test.setTimeout(180000);

  test.skip(!hasDualPersonaCredentials(), 'Set AUTH_TEST_USER_* + AUTH_TEST_ADMIN_*');

  test('create without a date → visible → a date needs a price → date is bookable', async ({
    page,
  }) => {
    const admin = getRequesterCredentials();
    const title = `E2E Workshop ${Date.now()}`;
    const main = page.locator('main');

    // The admin table is a table on wide screens and cards on narrow ones.
    const edit = main.getByRole('link', { name: title }).filter({ visible: true }).first();

    await loginWithCredentials(page, '/admin/workshops/new', admin.email, admin.password);
    await page.locator('#workshop-title').fill(title);
    await page.locator('#workshop-shortDescription').fill('Ein Satz für die Liste.');
    await page.locator('#workshop-objectives').fill('Etwas Neues können');
    await main.getByRole('button', { name: 'Speichern', exact: true }).click();
    await page.waitForURL(/\/admin\/workshops$/);

    await page.goto('/workshops');
    const row = main.getByRole('listitem').filter({ hasText: title });
    await expect(row).toContainText('Termin folgt');
    await row.getByRole('link').first().click();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(main.getByText('Etwas Neues können')).toBeVisible();

    // The same form changes it. A date without a price is refused.
    await page.goto('/admin/workshops');
    await edit.click();
    await main.getByRole('button', { name: 'Termin hinzufügen' }).click();
    const inAMonth = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    await page.locator('#date-0-start').fill(`${inAMonth}T18:30`);
    await page.locator('#date-0-place').fill('Online');
    await main.getByRole('button', { name: 'Speichern', exact: true }).click();
    await expect(main.getByRole('alert')).toContainText('Preis', { timeout: 15_000 });

    await page.locator('#workshop-price').selectOption('free');
    await main.getByRole('button', { name: 'Speichern', exact: true }).click();
    await page.waitForURL(/\/admin\/workshops$/);

    await page.goto('/workshops');
    await expect(row).toContainText('Kostenlos');
    await expect(row).not.toContainText('Termin folgt');

    // Tidy up the way the team would: hide it.
    await page.goto('/admin/workshops');
    await edit.click();
    await main.getByLabel('Auf der Website zeigen').uncheck();
    await main.getByRole('button', { name: 'Speichern', exact: true }).click();
    await page.waitForURL(/\/admin\/workshops$/);
    await page.goto('/workshops');
    await expect(row).toHaveCount(0);
  });
});
