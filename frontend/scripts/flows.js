// End-to-end walk of the auth flows that need transient state
// (registration -> OTP -> dashboard, and forgot-password -> OTP -> reset).
// Screenshots each step so the OTP/reset screens can be reviewed.

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = process.env.BASE || 'http://localhost:3111';
const MOBILE = process.argv.includes('--mobile');
const OUT = path.join(process.cwd(), 'temporary screenshots');
fs.mkdirSync(OUT, { recursive: true });
const SUF = MOBILE ? '-mobile' : '';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(page, name) {
  await sleep(500);
  await page.screenshot({ path: path.join(OUT, `${name}${SUF}.png`), fullPage: true });
  console.log(`  shot: ${name}${SUF}.png  @ ${await page.evaluate(() => location.pathname)}`);
}

async function run() {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport(
    MOBILE ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1440, height: 900 }
  );

  const uniq = Date.now().toString().slice(-7);

  // ---- Flow 1: registration -> OTP -> citizen dashboard ----
  console.log('\n[flow] registration');
  await page.goto(`${BASE}/register`, { waitUntil: 'networkidle0' });
  await page.type('#fullName', 'Test Citizen', { delay: 3 });
  await page.type('#mobile', `9${uniq.slice(0, 9).padEnd(9, '1')}`, { delay: 3 });
  await page.type('#email', `test${uniq}@example.com`, { delay: 3 });
  await page.type('#address', '14 Test Street, Ward 9', { delay: 3 });
  await page.type('#password', 'Citizen@1', { delay: 3 });
  await page.type('#confirmPassword', 'Citizen@1', { delay: 3 });
  await shot(page, 'flow-register-filled');
  await page.evaluate(() => {
    const cb = document.querySelector('input[type="checkbox"]');
    if (cb && !cb.checked) cb.click();
  });
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => location.pathname.includes('verify-otp'), { timeout: 15000 });
  await shot(page, 'flow-verify-otp');

  // Enter the demo OTP: focus the first box, then let auto-advance carry it.
  await page.click('input[aria-label="Digit 1"]');
  for (const ch of '123456') {
    await page.keyboard.type(ch, { delay: 60 });
  }
  await sleep(400);
  await shot(page, 'flow-otp-filled');
  // Submit if it did not auto-advance.
  if ((await page.evaluate(() => location.pathname)).includes('verify-otp')) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) =>
        x.textContent.trim().startsWith('Verify')
      );
      if (b && !b.disabled) b.click();
    });
  }
  await page
    .waitForFunction(() => location.pathname.includes('/citizen'), { timeout: 15000 })
    .catch(() => console.log('  !! did not reach /citizen'));
  await shot(page, 'flow-after-verify');

  // ---- Flow 2: forgot password -> OTP -> reset ----
  console.log('\n[flow] password recovery');
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${BASE}/forgot-password`, { waitUntil: 'networkidle0' });
  const idField = (await page.$('#identifier')) ? '#identifier' : 'input';
  await page.type(idField, 'priya@example.com', { delay: 3 });
  await page.click('button[type="submit"]');
  await page
    .waitForFunction(() => location.pathname.includes('verify-otp'), { timeout: 15000 })
    .catch(() => console.log('  !! no OTP step'));
  await shot(page, 'flow-reset-otp');
  await page.click('input[aria-label="Digit 1"]');
  for (const ch of '123456') await page.keyboard.type(ch, { delay: 60 });
  await sleep(400);
  if ((await page.evaluate(() => location.pathname)).includes('verify-otp')) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) =>
        x.textContent.trim().startsWith('Verify')
      );
      if (b && !b.disabled) b.click();
    });
  }
  await page
    .waitForFunction(() => location.pathname.includes('reset-password'), { timeout: 15000 })
    .catch(() => console.log('  !! did not reach /reset-password'));
  await shot(page, 'flow-reset-password');

  await browser.close();
}

run().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});
