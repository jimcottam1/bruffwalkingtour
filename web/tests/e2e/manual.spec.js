import { test, expect } from '@playwright/test';
import { stubMapModule } from './helpers.js';
import { WAYPOINTS } from '../../js/data.js';

/**
 * Manual mode ("Walk without GPS"): no geolocation at all, no boundary gate.
 * Each stop shows its written directions and an "I'm at …" link; the whole
 * tour can be walked through to the completion page.
 */
test.describe('manual mode — walk without GPS', () => {
  test.beforeEach(async ({ page }) => {
    await stubMapModule(page);
    // Any use of geolocation in manual mode is a bug — make it throw loudly.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        get() {
          window.__geoUsed = true;
          return undefined;
        },
      });
    });
  });

  test('intro page offers "Walk without GPS"', async ({ page }) => {
    await page.goto('/index.html');
    await expect(page.locator('#manual-btn')).toBeVisible();
    await expect(page.locator('#manual-btn')).toHaveAttribute('href', 'tour.html?mode=manual');
  });

  test('skips the gate and shows the first stop with directions', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('#manual-btn').click();
    await expect(page).toHaveURL(/tour\.html\?mode=manual/);

    await expect(page.locator('#boundary-gate')).toBeHidden();
    await expect(page.locator('#gps-badge')).toHaveText('Manual mode');
    await expect(page.locator('#navigation-instruction'))
      .toHaveText(`Next stop 1 of ${WAYPOINTS.length}: ${WAYPOINTS[0].name}`);
    await expect(page.locator('#distance-info')).toHaveText(WAYPOINTS[0].directions);
    await expect(page.locator('#arrival-link'))
      .toHaveAttribute('href', `detail.html?id=${WAYPOINTS[0].id}`);
    expect(await page.evaluate(() => window.__geoUsed === true)).toBe(false);
  });

  test('walks every stop in order and finishes on the completion page', async ({ page }) => {
    test.setTimeout(60_000); // visits every stop — longer than one page check
    await page.goto('/index.html');
    await page.locator('#manual-btn').click();

    for (let i = 0; i < WAYPOINTS.length; i++) {
      const wp = WAYPOINTS[i];
      await expect(page.locator('#navigation-instruction')).toContainText(wp.name);
      await page.locator('#arrival-link').click();
      await expect(page.locator('#waypoint-name')).toContainText(wp.name);
      await page.locator('#continue-btn').click();
    }

    await expect(page).toHaveURL(/complete\.html/);
    await expect(page.locator('.completed-item')).toHaveCount(WAYPOINTS.length);
    expect(await page.evaluate(() => window.__geoUsed === true)).toBe(false);
  });

  test('the normal Start button still uses GPS mode', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('#manual-btn').click();
    await page.goto('/index.html');
    await page.locator('#start-btn').click();
    await expect(page.locator('#gps-badge')).not.toHaveText('Manual mode');
    expect(await page.evaluate(() => sessionStorage.getItem('bruff_mode'))).toBeNull();
  });
});
