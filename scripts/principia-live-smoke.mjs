// Production smoke check: bounded load-only diagnostics; no heavy app actions.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const target = process.env.PRINCIPIA_URL || 'https://principia-physics-olympiad-pro.pages.dev/';
const outputDir = path.resolve('artifacts/principia-live-smoke');
await fs.mkdir(outputDir, { recursive: true });

const report = {
  target,
  startedAt: new Date().toISOString(),
  checks: [],
  result: 'unknown'
};

let failed = false;
const browser = await chromium.launch({ headless: true });

try {
  for (const device of [
    { name: 'desktop', viewport: { width: 1365, height: 900 }, mobile: false },
    { name: 'mobile', viewport: { width: 390, height: 844 }, mobile: true }
  ]) {
    const context = await browser.newContext({
      viewport: device.viewport,
      isMobile: device.mobile,
      hasTouch: device.mobile,
      deviceScaleFactor: 1
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);

    const events = {
      consoleErrors: [],
      pageErrors: [],
      failedRequests: [],
      badResponses: []
    };

    page.on('console', message => {
      if (message.type() === 'error') events.consoleErrors.push(message.text());
    });
    page.on('pageerror', error => events.pageErrors.push(error.stack || error.message));
    page.on('requestfailed', request => events.failedRequests.push({
      url: request.url(),
      error: request.failure()?.errorText || 'request failed'
    }));
    page.on('response', response => {
      if (response.status() >= 400) events.badResponses.push({
        status: response.status(),
        url: response.url()
      });
    });

    let navigation = { status: null, error: null };
    try {
      const response = await page.goto(target, {
        waitUntil: 'domcontentloaded',
        timeout: 20000
      });
      navigation.status = response?.status() ?? null;
      await page.waitForTimeout(2500);
    } catch (error) {
      navigation.error = error.stack || error.message;
      failed = true;
    }

    let state = {};
    try {
      state = await page.evaluate(() => {
        const app = document.getElementById('app');
        const startup = document.getElementById('principiaStartupError');
        return {
          title: document.title,
          url: location.href,
          readyState: document.readyState,
          bodyText: (document.body?.innerText || '').slice(0, 2500),
          bodyVisible: Boolean(document.body && document.body.getClientRects().length),
          appExists: Boolean(app),
          appChildCount: app?.childElementCount ?? null,
          appText: (app?.innerText || '').slice(0, 1200),
          startupError: startup?.innerText || null,
          scriptCount: document.scripts.length,
          loadedScriptCount: [...document.scripts].filter(script =>
            !script.src || performance.getEntriesByName(script.src).length > 0
          ).length,
          failedScriptUrls: [...document.scripts]
            .filter(script => script.src && !performance.getEntriesByName(script.src).length)
            .map(script => script.src)
            .slice(0, 50)
        };
      });
    } catch (error) {
      state.evaluationError = error.message;
      failed = true;
    }

    if (navigation.status !== 200 || !state.bodyVisible || !state.appExists ||
        state.appChildCount === 0 || state.startupError || events.pageErrors.length ||
        events.badResponses.some(response => response.status >= 500)) {
      failed = true;
    }

    const screenshot = path.join(outputDir, device.name + '.png');
    try {
      await page.screenshot({ path: screenshot, fullPage: false, timeout: 5000 });
    } catch (error) {
      events.screenshotError = error.message;
    }

    report.checks.push({
      device: device.name,
      viewport: device.viewport,
      navigation,
      state,
      events,
      screenshot
    });
    await context.close();
  }
} finally {
  await browser.close();
}

report.finishedAt = new Date().toISOString();
report.result = failed ? 'issues-detected' : 'page-rendered';
await fs.writeFile(path.join(outputDir, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (failed) process.exitCode = 1;
