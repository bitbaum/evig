/**
 * A computer is ordered and the order is answered, with no online payment:
 * a visitor without an account sends the order from the cart, staff find it in
 * the inbox and reply, and the reply goes out by mail.
 *
 * Mail is caught by scripts/ci/mail-sink.cjs (MAIL_SINK). With a payment
 * provider set up the cart pays online instead, so the journey does not apply.
 */

import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { getRequesterCredentials, loginWithCredentials } from './helpers/auth';
import { prepareE2EPage } from './helpers/ui';

const SINK = process.env.MAIL_SINK;

test.skip(!SINK, 'MAIL_SINK is where the reply is read from');

test('visitor orders without an account → staff reply → the reply is mailed', async ({ page }) => {
  test.setTimeout(120000);
  await prepareE2EPage(page);

  const { data: payment } = await (await page.request.get('/api/payments/providers')).json();
  test.skip(payment.providers.length > 0, 'Online payment is set up here');

  const { data } = await (await page.request.get('/api/listings?seller_type=revampit')).json();
  const device = data.items[0];
  expect(device, 'the seed has a device of our own').toBeTruthy();

  const buyer = `order-${Date.now()}@example.test`;
  await page.goto('/marketplace');
  await page.evaluate((item) => localStorage.setItem('revampit-cart-v1', JSON.stringify([item])), {
    id: device.id,
    title: device.title,
    priceChf: Number(device.price_chf),
    thumbnail: null,
    category: device.category,
    condition: device.condition,
  });

  await page.goto('/marketplace/cart');
  await page.getByRole('button', { name: 'Zur Kasse' }).click();
  await page.locator('#order-email').fill(buyer);
  await page.getByRole('button', { name: 'Bestellung senden' }).click();
  await expect(page.getByText('Deine Bestellung ist angekommen')).toBeVisible({ timeout: 15000 });

  const staff = getRequesterCredentials();
  await loginWithCredentials(page, '/admin/feedback', staff.email, staff.password);
  const reply = page.locator('form').filter({ hasText: buyer }).locator('textarea[name=body]');
  await expect(reply).toHaveValue(/danke für deine Bestellung/);
  await page.getByRole('button', { name: 'Antwort senden' }).first().click();
  await page.waitForURL(/sent=1/);

  await expect
    .poll(() => (SINK && existsSync(SINK) ? readFileSync(SINK, 'utf8') : ''))
    .toMatch(new RegExp(`${buyer}[^\\n]*Antwort von|Antwort von[^\\n]*${buyer}`));
});
