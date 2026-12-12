import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const KNOWN_ROUTES = [
  '/',
  '/home',
  '/about',
  '/competitions',
  '/competitions/:id',
  '/register',
  '/login',
  '/contact',
  '/dashboard',
  '/profile',
  '/teammates',
  '/recommended',
  '/teams/create',
  '/teams',
  '/teams/chat',
  '/teams/tasks',
  '/notifications',
  '/reputation',
  '/history',
  '/design-test',
];

const PAGES = [
  { id: 1, name: 'Home (The Room)', path: '/home' },
  { id: 2, name: 'About', path: '/about' },
  { id: 3, name: 'Browse Competitions', path: '/competitions' },
  { id: 4, name: 'Competition Details', path: '/competitions/sih-2026' },
  { id: 5, name: 'Register', path: '/register' },
  { id: 6, name: 'Login', path: '/login' },
  { id: 7, name: 'Contact Us', path: '/contact' },
  { id: 8, name: 'Dashboard', path: '/dashboard' },
  { id: 9, name: 'My Profile', path: '/profile' },
  { id: 10, name: 'Find Teammates', path: '/teammates' },
  { id: 11, name: 'Recommended', path: '/recommended' },
  { id: 12, name: 'Create Team', path: '/teams/create' },
  { id: 13, name: 'My Teams', path: '/teams' },
  { id: 14, name: 'Team Chat', path: '/teams/chat' },
  { id: 15, name: 'Team Tasks', path: '/teams/tasks' },
  { id: 16, name: 'Notifications', path: '/notifications' },
  { id: 17, name: 'Ratings & Score', path: '/reputation' },
  { id: 18, name: 'History & Portfolio', path: '/history' },
];

const VIEWPORTS = [
  { name: '1280px Desktop', width: 1280, height: 800 },
  { name: '768px Tablet', width: 768, height: 1024 },
  { name: '390px Mobile', width: 390, height: 844 },
];

async function runAudit() {
  console.log('🚀 Starting Comprehensive Audit of all 18 Pages at 1280px, 768px, and 390px...\n');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const results = [];

  for (const target of PAGES) {
    console.log(`\n======================================================`);
    console.log(`Auditing Page [${target.id}/18]: ${target.name} (${target.path})`);
    console.log(`======================================================`);

    const pageSummary = {
      id: target.id,
      name: target.name,
      path: target.path,
      viewports: {},
      consoleErrors: [],
      brokenLinks: [],
      keyboardNav: false,
      focusVisible: false,
    };

    // Listen for console errors & unhandled exceptions
    const pageErrors = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore expected network warnings or favicon 404s
        if (!text.includes('favicon') && !text.includes('socket-mock-ignore')) {
          pageErrors.push(text);
        }
      }
    });

    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height });
      const url = `http://localhost:3000${target.path}`;

      try {
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
      } catch (e) {
        try {
          await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10000 });
        } catch (e2) {
          console.error(`  ❌ Failed to load ${url} at ${vp.name}:`, e2.message);
        }
      }

      // 1. Check Horizontal Overflow
      const overflow = await page.evaluate(() => {
        const docWidth = document.documentElement.scrollWidth;
        const winWidth = window.innerWidth;
        return {
          scrollWidth: docWidth,
          innerWidth: winWidth,
          hasOverflow: docWidth > winWidth + 3,
        };
      });

      // 2. Check Broken Links
      const broken = await page.evaluate((known) => {
        const anchors = Array.from(document.querySelectorAll('a[href]'));
        const bad = [];
        for (const a of anchors) {
          const href = a.getAttribute('href');
          if (href && href.startsWith('/') && !href.startsWith('//')) {
            const clean = href.split('?')[0].split('#')[0];
            const isKnown = known.some((k) => {
              if (k.includes(':')) {
                const base = k.split('/:')[0];
                return clean.startsWith(base);
              }
              return k === clean;
            });
            if (!isKnown && clean !== '/design-test' && !bad.includes(href)) {
              bad.push(href);
            }
          }
        }
        return bad;
      }, KNOWN_ROUTES);

      if (broken.length > 0) {
        pageSummary.brokenLinks.push(...broken);
      }

      // 3. Test Keyboard Navigation & Focus Visible (run at 1280px)
      if (vp.width === 1280) {
        await page.keyboard.press('Tab');
        const focusTest = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return { focused: false };
          const style = window.getComputedStyle(el);
          const hasOutline =
            style.outlineStyle !== 'none' &&
            style.outlineWidth !== '0px' &&
            style.outlineColor !== 'transparent';
          const hasBoxShadow = style.boxShadow && style.boxShadow !== 'none';
          return {
            focused: true,
            tag: el.tagName,
            hasVisibleFocus: hasOutline || hasBoxShadow,
          };
        });

        pageSummary.keyboardNav = focusTest.focused;
        pageSummary.focusVisible = focusTest.hasVisibleFocus;
      }

      pageSummary.viewports[vp.name] = {
        overflow: overflow.hasOverflow,
        scrollWidth: overflow.scrollWidth,
        innerWidth: overflow.innerWidth,
      };

      console.log(
        `  📱 Viewport ${vp.name}: Overflow = ${overflow.hasOverflow ? `⚠️ YES (${overflow.scrollWidth}px vs ${overflow.innerWidth}px)` : '✅ No'}`
      );
    }

    pageSummary.consoleErrors = [...new Set(pageErrors)];
    console.log(`  🔍 Console Errors: ${pageSummary.consoleErrors.length === 0 ? '✅ 0' : `❌ ${pageSummary.consoleErrors.length} errors`}`);
    console.log(`  🔗 Broken Links: ${pageSummary.brokenLinks.length === 0 ? '✅ 0' : `⚠️ ${pageSummary.brokenLinks.join(', ')}`}`);
    console.log(`  ⌨️ Keyboard Navigation: ${pageSummary.keyboardNav ? '✅ Focusable' : '⚠️ None'}`);
    console.log(`  🎯 Focus Visible Ring: ${pageSummary.focusVisible ? '✅ Yes' : '⚠️ Default'}`);

    results.push(pageSummary);
  }

  await browser.close();

  // Save audit results
  const outputPath = '/tmp/crewx-18-pages-audit.json';
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n🎉 Audit Complete! Results saved to ${outputPath}`);
}

runAudit().catch((err) => {
  console.error('Audit failed with error:', err);
  process.exit(1);
});
