// Report console errors / warnings and page exceptions across routes.
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://localhost:3111';

const ACCOUNTS = {
  citizen: { mode: 'Citizen', email: 'priya@example.com', pw: 'Citizen@1' },
  admin: { mode: 'Staff', email: 'admin@civicpulse.gov', pw: 'Admin@2026' },
  elec: { mode: 'Staff', email: 'elec@civicpulse.gov', pw: 'Staff@2026' },
};
const ROUTES = [
  ['landing', '/', null],
  ['login', '/login', null],
  ['register', '/register', null],
  ['citizen-dashboard', '/citizen/dashboard', 'citizen'],
  ['citizen-new', '/citizen/complaint/new', 'citizen'],
  ['citizen-detail', '/citizen/complaint/cmp-0001', 'citizen'],
  ['admin-dashboard', '/admin/dashboard', 'admin'],
  ['admin-analytics', '/admin/analytics', 'admin'],
  ['admin-staff', '/admin/staff', 'admin'],
  ['dept-dashboard', '/dept/electricity/dashboard', 'elec'],
  ['dept-reports', '/dept/electricity/reports', 'elec'],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DARK = process.argv.includes('--dark');

async function login(page, a) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
  await page.evaluate((m) => {
    const b = [...document.querySelectorAll('button[aria-pressed]')].find((x) => x.textContent.trim() === m);
    if (b) b.click();
  }, a.mode);
  await page.type('#identifier', a.email, { delay: 3 });
  await page.type('#password', a.pw, { delay: 3 });
  await Promise.all([
    page.waitForFunction(() => !location.pathname.startsWith('/login'), { timeout: 20000 }),
    page.click('button[type="submit"]'),
  ]);
  await sleep(400);
}

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const byRole = new Map();
  for (const r of ROUTES) {
    const k = r[2] || '__public';
    if (!byRole.has(k)) byRole.set(k, []);
    byRole.get(k).push(r);
  }
  let total = 0;
  for (const [roleKey, list] of byRole) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.evaluateOnNewDocument((d) => {
      try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch {}
    }, DARK);

    let bucket = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') bucket.push(`[${m.type()}] ${m.text().slice(0, 200)}`);
    });
    page.on('pageerror', (e) => bucket.push(`[pageerror] ${e.message.slice(0, 200)}`));

    if (roleKey !== '__public') await login(page, ACCOUNTS[roleKey]);
    for (const [name, route] of list) {
      bucket = [];
      await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle0' });
      await sleep(900);
      const real = bucket.filter((b) => !/favicon|Download the React DevTools/i.test(b));
      if (real.length) {
        total += real.length;
        console.log(`\n[${name}]`);
        [...new Set(real)].forEach((r) => console.log('  ' + r));
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(`\nconsole issues: ${total}${DARK ? ' (dark)' : ''}`);
})();
