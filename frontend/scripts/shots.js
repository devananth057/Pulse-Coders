// Batch visual-review capture for CivicPulse.
// Usage: node scripts/shots.js [--mobile] [--dark] [--only=<substr>]
// Requires the dev server to already be running (see BASE).

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = process.env.BASE || 'http://localhost:3111';

const flags = process.argv.slice(2);
const MOBILE = flags.includes('--mobile');
const DARK = flags.includes('--dark');
const onlyFlag = flags.find((f) => f.startsWith('--only='));
const ONLY = onlyFlag ? onlyFlag.split('=')[1] : null;

const VIEWPORT = MOBILE
  ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : { width: 1440, height: 900, deviceScaleFactor: 1 };

const SUFFIX = `${MOBILE ? '-mobile' : ''}${DARK ? '-dark' : ''}`;

const ACCOUNTS = {
  citizen: { mode: 'Citizen', email: 'priya@example.com', pw: 'Citizen@1' },
  admin: { mode: 'Staff', email: 'admin@civicpulse.gov', pw: 'Admin@2026' },
  elec: { mode: 'Staff', email: 'elec@civicpulse.gov', pw: 'Staff@2026' },
};

// [name, path, roleKeyOrNull]
const ROUTES = [
  ['landing', '/', null],
  ['login', '/login', null],
  ['register', '/register', null],
  ['forgot-password', '/forgot-password', null],

  ['citizen-dashboard', '/citizen/dashboard', 'citizen'],
  ['citizen-new', '/citizen/complaint/new', 'citizen'],
  ['citizen-history', '/citizen/complaint/history', 'citizen'],
  ['citizen-detail', '/citizen/complaint/cmp-0001', 'citizen'],
  ['citizen-profile', '/citizen/profile', 'citizen'],

  ['admin-dashboard', '/admin/dashboard', 'admin'],
  ['admin-complaints', '/admin/complaints', 'admin'],
  ['admin-citizens', '/admin/citizens', 'admin'],
  ['admin-staff', '/admin/staff', 'admin'],
  ['admin-departments', '/admin/departments', 'admin'],
  ['admin-analytics', '/admin/analytics', 'admin'],

  ['dept-dashboard', '/dept/electricity/dashboard', 'elec'],
  ['dept-reports', '/dept/electricity/reports', 'elec'],
];

const OUT = path.join(process.cwd(), 'temporary screenshots');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function applyTheme(page) {
  await page.evaluateOnNewDocument((dark) => {
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {}
  }, DARK);
}

async function login(page, acct) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0', timeout: 45000 });

  // Pick the Citizen/Staff role tab by its accessible label.
  await page.evaluate((mode) => {
    const btn = [...document.querySelectorAll('button[aria-pressed]')].find(
      (b) => b.textContent.trim() === mode
    );
    if (btn) btn.click();
  }, acct.mode);

  await page.type('#identifier', acct.email, { delay: 4 });
  await page.type('#password', acct.pw, { delay: 4 });
  await Promise.all([
    page.waitForFunction(() => !location.pathname.startsWith('/login'), {
      timeout: 20000,
    }),
    page.click('button[type="submit"]'),
  ]);
  await sleep(500);
}

async function capture(page, name, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle0', timeout: 45000 });
  // Let entry animations + recharts settle.
  await sleep(900);
  const file = path.join(OUT, `${name}${SUFFIX}.png`);
  await page.screenshot({ path: file, fullPage: true });
  const finalPath = await page.evaluate(() => location.pathname);
  const flag = finalPath !== route ? `  (redirected -> ${finalPath})` : '';
  console.log(`  ${name}${SUFFIX}.png${flag}`);
}

async function main() {
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const targets = ROUTES.filter(([n]) => !ONLY || n.includes(ONLY));
  const byRole = new Map();
  for (const r of targets) {
    const key = r[2] || '__public';
    if (!byRole.has(key)) byRole.set(key, []);
    byRole.get(key).push(r);
  }

  for (const [roleKey, list] of byRole) {
    const page = await browser.newPage();
    await page.setViewport(VIEWPORT);
    await applyTheme(page);

    if (roleKey !== '__public') {
      console.log(`\n[${roleKey}] signing in...`);
      await login(page, ACCOUNTS[roleKey]);
    } else {
      console.log(`\n[public]`);
    }

    for (const [name, route] of list) {
      try {
        await capture(page, name, route);
      } catch (e) {
        console.log(`  !! ${name}: ${e.message.split('\n')[0]}`);
      }
    }
    await page.close();
  }

  await browser.close();
  console.log(`\nSaved to: ${OUT}`);
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});
