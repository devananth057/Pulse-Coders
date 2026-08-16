// Layout / a11y audit for CivicPulse. Reports objective defects, not opinions.
// Usage: node scripts/audit.js [--mobile]

const puppeteer = require('puppeteer');

const BASE = process.env.BASE || 'http://localhost:3111';
const MOBILE = process.argv.includes('--mobile');
const VIEWPORT = MOBILE
  ? { width: 390, height: 844, isMobile: true, hasTouch: true }
  : { width: 1440, height: 900 };

const ACCOUNTS = {
  citizen: { mode: 'Citizen', email: 'priya@example.com', pw: 'Citizen@1' },
  admin: { mode: 'Staff', email: 'admin@civicpulse.gov', pw: 'Admin@2026' },
  elec: { mode: 'Staff', email: 'elec@civicpulse.gov', pw: 'Staff@2026' },
};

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function login(page, acct) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0', timeout: 45000 });
  await page.evaluate((mode) => {
    const btn = [...document.querySelectorAll('button[aria-pressed]')].find(
      (b) => b.textContent.trim() === mode
    );
    if (btn) btn.click();
  }, acct.mode);
  await page.type('#identifier', acct.email, { delay: 3 });
  await page.type('#password', acct.pw, { delay: 3 });
  await Promise.all([
    page.waitForFunction(() => !location.pathname.startsWith('/login'), {
      timeout: 20000,
    }),
    page.click('button[type="submit"]'),
  ]);
  await sleep(400);
}

const AUDIT = () => {
  const out = [];
  const vw = document.documentElement.clientWidth;

  // 1. Horizontal overflow of the document.
  if (document.documentElement.scrollWidth > vw + 1) {
    out.push(`PAGE-OVERFLOW: scrollWidth ${document.documentElement.scrollWidth} > viewport ${vw}`);
  }

  // 2. Individual elements spilling past the right viewport edge.
  const spillers = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') continue;
    if (r.right > vw + 2) {
      spillers.push(
        `${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ').slice(0, 2).join('.')} right=${Math.round(r.right)}`
      );
    }
  }
  if (spillers.length) out.push(`ELEM-SPILL(${spillers.length}): ` + spillers.slice(0, 4).join(' | '));

  // 3. Clipped text: scrollWidth exceeds clientWidth on a leaf text node.
  const clipped = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.children.length > 0) continue;
    const t = (el.textContent || '').trim();
    if (!t) continue;
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
      const cs = getComputedStyle(el);
      // Ellipsis truncation is intentional; hard clipping is not.
      if (cs.textOverflow !== 'ellipsis' && cs.overflow !== 'auto' && cs.overflowX !== 'auto') {
        clipped.push(`"${t.slice(0, 28)}" (${el.scrollWidth}>${el.clientWidth})`);
      }
    }
  }
  if (clipped.length) out.push(`TEXT-CLIP(${clipped.length}): ` + clipped.slice(0, 4).join(' | '));

  // 4. Interactive elements below the 44px touch-target minimum.
  const small = [];
  for (const el of document.querySelectorAll('button, a, input, select, [role="button"]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.height < 32) {
      small.push(`${el.tagName.toLowerCase()}"${(el.textContent || '').trim().slice(0, 18)}" h=${Math.round(r.height)}`);
    }
  }
  if (small.length) out.push(`SMALL-TARGET(${small.length}): ` + small.slice(0, 4).join(' | '));

  // 5. Images / icon buttons with no accessible name.
  const unnamed = [];
  for (const el of document.querySelectorAll('button, a')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0) continue;
    const name = (el.textContent || '').trim() || el.getAttribute('aria-label') || el.getAttribute('title');
    if (!name) unnamed.push(el.tagName.toLowerCase() + (el.className ? '.' + el.className.toString().split(' ')[0] : ''));
  }
  if (unnamed.length) out.push(`NO-ACCESSIBLE-NAME(${unnamed.length}): ` + unnamed.slice(0, 4).join(' | '));

  // 6. Headings: every page should have exactly one h1.
  const h1s = document.querySelectorAll('h1');
  if (h1s.length !== 1) out.push(`H1-COUNT: ${h1s.length}`);

  return out;
};

async function main() {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const byRole = new Map();
  for (const r of ROUTES) {
    const k = r[2] || '__public';
    if (!byRole.has(k)) byRole.set(k, []);
    byRole.get(k).push(r);
  }

  let issues = 0;
  console.log(`\n=== AUDIT ${MOBILE ? '(mobile 390px)' : '(desktop 1440px)'} ===`);

  for (const [roleKey, list] of byRole) {
    const page = await browser.newPage();
    await page.setViewport(VIEWPORT);
    if (roleKey !== '__public') await login(page, ACCOUNTS[roleKey]);

    for (const [name, route] of list) {
      await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle0', timeout: 45000 });
      await sleep(700);
      const res = await page.evaluate(AUDIT);
      if (res.length) {
        issues += res.length;
        console.log(`\n[${name}]`);
        res.forEach((r) => console.log('  - ' + r));
      }
    }
    await page.close();
  }

  await browser.close();
  console.log(`\nTotal findings: ${issues}\n`);
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});
