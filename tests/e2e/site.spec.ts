import { test, expect } from '@playwright/test';

// DOM contract: one main landmark and semantic section IDs; read QA_SETUP.md.
test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('identity and primary CTA are present', async ({ page }) => {
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/AI Genesis Hacks/i);
  await expect(page.getByText('Impact. Security. Intelligence.', { exact: true }).first()).toBeVisible();
  await expect(page.locator('a[href="https://luma.com/sxb7ae0h"]').first()).toBeVisible();
});

test('confirmed external actions point to correct URLs', async ({ page }) => {
  await expect(page.locator('a[href="https://luma.com/sxb7ae0h"]').first()).toHaveAttribute('href', 'https://luma.com/sxb7ae0h');
  await expect(page.locator('a[href="mailto:nsdcsjsu@gmail.com"]').first()).toBeVisible();
  await expect(page.locator('a[href="https://github.com/MLH/mlh-policies/blob/main/code-of-conduct.md"]').first()).toBeVisible();
});

test('all required semantic sections exist', async ({ page }) => {
  for (const id of ['about', 'tracks', 'schedule', 'awards', 'faq', 'rules']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('three tracks, three track prizes and two sponsor prizes are represented', async ({ page }) => {
  const tracks = page.locator('#tracks');
  for (const track of ['Impact', 'Security', 'Intelligence']) {
    await expect(tracks.getByRole('heading', { name: track, exact: true })).toBeVisible();
  }
  await expect(tracks.getByRole('heading', { level: 3 })).toHaveCount(3);
  const awards = page.locator('#awards');
  await expect(awards.getByRole('heading', { level: 3 })).toHaveText(['Track prizes', 'Additional prizes']);
  for (const award of ['Best Impact Track Project', 'Best Security Track Project', 'Best Intelligence Track Project']) {
    await expect(awards.getByText(award, { exact: true })).toBeVisible();
  }
  for (const [award, sponsor] of [['Best Use of Adobe Suite', 'Adobe'], ['Best Use of Adaption', 'Adaption']]) {
    const card = awards.locator('li', { hasText: award });
    await expect(card).toContainText('any track');
    const logo = card.getByRole('img', { name: `Sponsored by ${sponsor}` });
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('schedule shows key times and deadline', async ({ page }) => {
  const schedule = page.locator('#schedule');
  await expect(schedule).toContainText('8:30 AM');
  await expect(schedule).toContainText('5:00 PM');
  await expect(schedule).toContainText('7:30 PM');
  await expect(schedule).toContainText(/Project submissions due/i);
});

test('pending event rules are not a dead link', async ({ page }) => {
  const rules = page.locator('#rules');
  await expect(rules).toContainText(/coming soon|to be announced|pending/i);
  await expect(rules.locator('a[href="#"], a[href=""], button:not([disabled])', { hasText: /rules/i })).toHaveCount(0);
});

test('no empty or placeholder links are active', async ({ page }) => {
  await expect(page.locator('a[href="#"], a[href=""], a:not([href])')).toHaveCount(0);
});

test('tracks anchor can be deep-linked', async ({ page }) => {
  await page.goto('/#tracks');
  await expect(page.locator('#tracks')).toBeVisible();
  await expect(page).toHaveURL(/#tracks$/);
});

test('metadata describes the event', async ({ page }) => {
  await expect(page).toHaveTitle(/AI Genesis Hacks/i);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{20,}/);
});

test('no horizontal overflow at common viewport widths', async ({ page }) => {
  for (const width of [320, 375, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    await page.evaluate(async () => { await document.fonts.ready; });
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(widths.client + 1);
  }
});

test('mobile navigation is accessible', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-specific test');
  const menu = page.getByRole('button', { name: /open (the )?(menu|navigation)|menu/i });
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page.getByRole('navigation').getByRole('link', { name: /tracks/i }).first()).toBeVisible();
});

test('venue reads exactly San Jose State University with no pending notice', async ({ page }) => {
  await expect(page.getByText('San Jose State University', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/confirmation pending/i)).toHaveCount(0);
});

test('track cards have no emoji', async ({ page }) => {
  const text = await page.locator('#tracks').innerText();
  expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
});

for (const [route, name] of [['/organizers', 'Organizers'], ['/sponsors', 'Sponsors']] as const) {
  test(`${route} renders as a dedicated page and survives reload`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator(`#${route.slice(1)}`)).toHaveCount(1);
    await expect(page.locator('#tracks')).toHaveCount(0);
    await page.reload();
    await expect(page.locator(`#${route.slice(1)}`)).toHaveCount(1);
    if (await page.getByRole('button', { name: 'Open menu' }).isVisible()) await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.locator('a[aria-current="page"]', { hasText: name })).toHaveCount(1);
  });
}

test('nav opens dedicated pages and back/forward work', async ({ page }) => {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Sponsors' }).click();
  await expect(page).toHaveURL(/\/sponsors$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#tracks')).toBeVisible();
  await page.goForward();
  await expect(page.locator('#sponsors')).toBeVisible();
  await page.getByRole('link', { name: 'AI Genesis Hacks home' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/AI Genesis Hacks/i);
});

const placeholder = 'Community channel coming soon';

test('hero community placeholder is disabled, unlinked and not focusable', async ({ page }) => {
  const button = page.getByRole('button', { name: placeholder, exact: true });
  await expect(button).toBeVisible();
  await expect(button).toBeDisabled();
  await expect(page.getByRole('link', { name: placeholder })).toHaveCount(0);
  await button.evaluate((el: HTMLElement) => el.focus());
  await expect(button).not.toBeFocused();
  await button.click({ force: true });
  await expect(page).toHaveURL(/\/$/);
});

test('footer community placeholder is plain text', async ({ page }) => {
  const item = page.locator('footer').getByText(placeholder, { exact: true });
  await expect(item).toBeVisible();
  await expect(item.locator('a, button')).toHaveCount(0);
  await expect(page.locator('footer a', { hasText: placeholder })).toHaveCount(0);
});

test('no Discord links or labels remain on any page, and registration still works', async ({ page }) => {
  for (const route of ['/', '/organizers', '/sponsors']) {
    await page.goto(route);
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('a[href*="discord"]')).toHaveCount(0);
    expect(await page.content()).not.toMatch(/discord/i);
    await expect(page.locator('a[href="https://luma.com/sxb7ae0h"]').first()).toBeVisible();
  }
});

test('community FAQ and calendar file announce the coming channel', async ({ page, request }) => {
  await expect(page.locator('#faq')).toContainText('A community channel is coming soon.');
  const ics = (await (await request.get('/ai-genesis-hacks.ics')).text()).replace(/\r?\n /g, '');
  expect(ics).toContain(placeholder);
  expect(ics).not.toMatch(/discord/i);
});

test('hero actions do not overlap or overflow on narrow screens', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const button = page.getByRole('button', { name: placeholder });
    const box = (await button.boundingBox())!;
    const calendar = (await page.getByRole('link', { name: 'Add to calendar' }).boundingBox())!;
    const register = (await page.getByRole('link', { name: 'Register on Luma' }).first().boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(register.y + register.height);
    expect(calendar.y).toBeGreaterThanOrEqual(box.y + box.height);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(await button.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test('Best Overall is gone', async ({ page }) => {
  expect(await page.content()).not.toMatch(/best overall/i);
});

test.describe('sponsor globe', () => {
  const sponsors = [['Adobe', 'https://www.adobe.com/'], ['Adaption', 'https://adaptionlabs.ai/']] as const;

  test('links each logo to its sponsor, with no prices on the page', async ({ page }) => {
    await page.goto('/sponsors');
    for (const [name, url] of sponsors) {
      const link = page.getByTestId('sponsor-globe').getByRole('link', { name, exact: true });
      await expect(link).toHaveAttribute('href', url);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect.poll(() => link.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.locator('main').innerText()).not.toContain('$');
  });

  test('spins, and the pause button stops it', async ({ page }) => {
    await page.goto('/sponsors');
    const item = page.getByTestId('sponsor-globe').locator('li').first();
    const at = () => item.getAttribute('style');
    const start = await at();
    await expect.poll(at).not.toBe(start);
    await page.getByRole('button', { name: 'Pause rotation' }).click();
    const paused = await at();
    await page.waitForTimeout(300);
    expect(await at()).toBe(paused);
  });

  test('holds still with reduced motion, turns on drag without following the link', async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/sponsors');
    await expect(page.getByRole('button', { name: /rotation/ })).toHaveCount(0);
    const globe = page.getByTestId('sponsor-globe');
    const item = globe.locator('li').first();
    const before = await item.getAttribute('style');
    await page.waitForTimeout(300);
    expect(await item.getAttribute('style')).toBe(before);
    let opened = 0;
    context.on('page', () => (opened += 1));
    const box = (await item.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    expect(await item.getAttribute('style')).not.toBe(before);
    await page.waitForTimeout(300);
    expect(opened).toBe(0);
  });

  test('keyboard focus turns a logo to the front', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/sponsors');
    const link = page.getByRole('link', { name: 'Adaption', exact: true });
    for (let i = 0; i < 30 && !(await link.evaluate(el => el === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    const item = page.getByTestId('sponsor-globe').locator('li').nth(1);
    await expect(item).toHaveCSS('opacity', /^(0\.9\d*|1)$/);
  });
});
