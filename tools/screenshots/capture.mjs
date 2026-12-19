#!/usr/bin/env node
/**
 * Capture every In-Tuned documentation screenshot, in order, with Playwright.
 *
 *   node tools/screenshots/capture.mjs live     public pages of the live site (plain GET page loads only)
 *   node tools/screenshots/capture.mjs local    everything on the local modular server (wsgi:application)
 *   node tools/screenshots/capture.mjs legacy   three admin shots on the local legacy server (server.py)
 *
 * "local" runs these groups in order (each can also be named on its own, but they
 * depend on each other's data, so a full run should start from a freshly seeded
 * database): guest, accounts, emma, feedback, admin.
 *
 * Environment
 *   PLAYWRIGHT_MODULE    path to the playwright package (falls back to require('playwright'))
 *   INTUNED_PRIVATE_DIR  folder with local.env and local-credentials.txt (make_local_env.py)
 *   INTUNED_BASE_URL     local modular server, default http://127.0.0.1:5055
 *   INTUNED_LEGACY_URL   local legacy server, default http://127.0.0.1:5056
 *   INTUNED_LIVE_URL     live site, default https://intunedreflection.com
 *   INTUNED_PYTHON       Python used for the lockout reset, default <repo>/.venv/bin/python
 *   SCREENSHOT_DIR       output folder, default <repo>/docs/screenshots
 *   API_SAMPLE_DIR       output folder for live text captures, default <repo>/docs/api-samples
 *   CAPTURE_MANIFEST     optional JSON file that records what each screenshot shows
 *   CAPTURE_DEBUG_DIR    optional folder for a screenshot of the page when a step fails
 *
 * Privacy: all people and texts are fictional (Emma Dawson, Marcus Bryan). Before every
 * screenshot the page is checked for any local password or key, any email other than the
 * two demo addresses, and the terms in the optional private forbidden-terms.txt (such as
 * the owner's name); the run stops if one appears. admin.html greets the owner by first
 * name, so its HTML is rewritten to "Welcome, Admin" in the browser at capture time (the
 * repository file is not changed).
 */

import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const BASE = (process.env.INTUNED_BASE_URL || 'http://127.0.0.1:5055').replace(/\/$/, '');
const LEGACY = (process.env.INTUNED_LEGACY_URL || 'http://127.0.0.1:5056').replace(/\/$/, '');
const LIVE = (process.env.INTUNED_LIVE_URL || 'https://intunedreflection.com').replace(/\/$/, '');
const PYTHON = process.env.INTUNED_PYTHON || path.join(REPO, '.venv', 'bin', 'python');
const OUT = process.env.SCREENSHOT_DIR || path.join(REPO, 'docs', 'screenshots');
const SAMPLES = process.env.API_SAMPLE_DIR || path.join(REPO, 'docs', 'api-samples');
const MANIFEST = process.env.CAPTURE_MANIFEST || '';
const DEBUG_DIR = process.env.CAPTURE_DEBUG_DIR || '';
const FONT_ORIGINS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

const EMMA = { first: 'Emma', last: 'Dawson', username: 'emma.dawson', email: 'emma.dawson@example.com' };
const MARCUS = { first: 'Marcus', last: 'Bryan', username: 'marcus.bryan', email: 'marcus.bryan@example.com' };
const ALLOWED_EMAILS = new Set([EMMA.email, MARCUS.email]);

// Fictional texts. Results noted here are what the detector returned when the plan was made.
const TEXT = {
  joyLong: 'I finally finished the first draft of my thesis today and I feel so proud and relieved. Celebrating with tacos tonight!',
  mixed: 'Moving to a new city next week. I am excited about the fresh start but sad to leave my friends behind.',
  anger: 'I am furious. My neighbor blasted music until 3 AM again and laughed when I asked him to stop.',
  disgust: 'Someone left rotten leftovers in the office fridge again and the smell was disgusting. Gross.',
  fear: 'My job interview is tomorrow morning and I keep rehearsing my answers. I am nervous and a little scared I will freeze.',
  joy: 'I am grateful and excited to begin something new today.',
  sadness: 'I feel so sad and lonely tonight. I miss my grandmother and her kitchen full of laughter.',
  passion: 'I love painting at sunrise. Every brushstroke feels alive and I am so passionate about starting the next canvas.',
  surprise: 'Wow, I did not expect that at all! My brother showed up at my door after five years abroad. I am completely stunned.',
  fearLow: 'I am a bit worried about the exam next week.',
  fearHigh: 'I am terrified and panicking. My heart is racing and I am so scared something terrible will happen.',
  plain: 'I cannot believe we actually won the championship. Best day ever.',
  caps: 'I CANNOT BELIEVE we actually won the championship!!! Best day EVER!!!',
  spanishInput: 'Hoy me siento muy feliz porque mi hermana tuvo a su bebé. ¡Por fin soy tía!',
  portugueseInput: 'Estou com muita saudade da minha família, mas muito feliz por começar um emprego novo em Lisboa.',
  spanishUi: 'Estoy muy enojada porque cancelaron mi vuelo otra vez y nadie nos dio explicaciones.',
  portugueseUi: 'Tenho medo de apresentar meu projeto amanhã na frente de toda a equipe.',
  french: "Je suis très heureuse aujourd'hui.",
  neutral: 'The table is next to the window.',
  lowSignal: '12345',
  // The repository's own gentlest crisis test phrase (tests/test_detector.py):
  // Portuguese for "I can't take it anymore". Used for every crisis screenshot.
  crisis: 'não aguento mais',
  faucet: 'I finally fixed the leaky kitchen faucet by myself today. Small win, but I feel proud and calm.',
  faucetReflection: 'Bought a new washer for the bathroom sink too. Saturday project.',
  faucetEdit: ' Total cost: four dollars.',
  wordLimit: Array(25).fill('Today I walked by the river and felt calm again.').join(' '),
};
const FEEDBACK = {
  fb1: 'Mostly right, but I felt more excited than sad about the move.',
  api: [
    { text: TEXT.caps, locale: 'en', feedback: 'Spot on. Pure joy after the final whistle.' },
    { text: TEXT.neutral, locale: 'en', feedback: 'Neutral makes sense here. This was just a test sentence.' },
    { text: TEXT.spanishUi, locale: 'es', feedback: 'Más que frustrada, estaba cansada.' },
  ],
};
const NOTICES = {
  n1: 'In tuned will be offline for scheduled upgrades on Saturday from 9 to 10 PM Eastern.',
  n2: 'New: pin your favorite journal entries to keep them at the top of your list.',
};
const MAINTENANCE_MESSAGE = 'In tuned is getting a few upgrades. Please check back in an hour.';
const DEMO_LEXICON = path.join(HERE, 'demo-lexicon-en.json');

// ------------------------------------------------------------------ helpers

function readKeyValues(file) {
  const values = {};
  for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const at = line.indexOf('=');
    values[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return values;
}

let CREDS = {};
let SECRETS = [];
// Optional forbidden-terms.txt in the private folder: one case-insensitive regular
// expression per line (for example the owner's real name); kept out of the repository.
let FORBIDDEN = [];
function loadForbiddenTerms() {
  const dir = process.env.INTUNED_PRIVATE_DIR;
  const file = dir ? path.join(dir, 'forbidden-terms.txt') : '';
  if (!file || !fs.existsSync(file)) return;
  FORBIDDEN = fs.readFileSync(file, 'utf8').split('\n').map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#')).map((l) => new RegExp(l, 'i'));
  console.log(`Privacy guard: ${FORBIDDEN.length} forbidden terms loaded.`);
}

function loadCredentials() {
  const dir = process.env.INTUNED_PRIVATE_DIR;
  if (!dir) throw new Error('Set INTUNED_PRIVATE_DIR to the folder made by make_local_env.py');
  const env = readKeyValues(path.join(dir, 'local.env'));
  CREDS = { ...readKeyValues(path.join(dir, 'local-credentials.txt')), ADMIN_USERNAME: env.ADMIN_USERNAME || 'admin' };
  SECRETS = Object.entries(CREDS).filter(([k, v]) => k !== 'ADMIN_USERNAME' && v).map(([, v]) => v);
  if (env.SECRET_KEY) SECRETS.push(env.SECRET_KEY);
  for (const key of ['ADMIN_PASSWORD', 'DEV_PASSWORD', 'EMMA_PASSWORD', 'MARCUS_PASSWORD', 'MARCUS_RESET_PASSWORD']) {
    if (!CREDS[key]) throw new Error(`${key} missing from local-credentials.txt`);
  }
}

/** A random wrong password: long enough to pass the request schema, never stored. */
function wrongPassword() {
  return 'Wrong' + crypto.randomBytes(9).toString('base64url') + '7q';
}

const manifest = [];
const liveRequests = [];
let browser;

async function newContext({ viewport = 'desktop', colorScheme = 'dark', locale = 'en-US', origin = BASE, live = false } = {}) {
  const ctx = await browser.newContext({
    ...VIEWPORTS[viewport],
    colorScheme,
    locale,
    timezoneId: 'America/New_York',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const allowed = new Set([origin, ...FONT_ORIGINS]);
  await ctx.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (!allowed.has(url.origin)) return route.abort('blockedbyclient');
    if (live && url.origin === origin) {
      liveRequests.push(`${request.method()} ${url.pathname}${url.search}`);
      if (request.method() !== 'GET') return route.abort('blockedbyclient'); // live site: GET only
    }
    if (request.resourceType() === 'document' && (url.pathname === '/admin' || url.pathname === '/admin.html')) {
      const response = await route.fetch();
      // admin.html greets the owner by first name (heading and loading screen).
      const body = (await response.text()).replace(/Welcome, [A-Z][A-Za-z'-]*/g, 'Welcome, Admin');
      return route.fulfill({ response, body });
    }
    return route.continue();
  });
  ctx.meta = { viewport, colorScheme, locale };
  return ctx;
}

async function open(ctx, urlPath, base = BASE) {
  const page = await ctx.newPage();
  const response = await page.goto(base + urlPath, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  page.lastResponse = response;
  return page;
}

async function settle(page, ms = 350) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}

async function guard(page, file) {
  const info = await page.evaluate(() => ({
    text: document.body ? document.body.innerText : '',
    html: document.documentElement.outerHTML,
    values: [...document.querySelectorAll('input, textarea')]
      .filter((el) => el.type !== 'password' && el.type !== 'hidden' && el.type !== 'file')
      .map((el) => el.value),
  }));
  const visible = `${info.text}\n${info.values.join('\n')}`;
  for (const pattern of FORBIDDEN) {
    if (pattern.test(visible) || pattern.test(info.html)) throw new Error(`Privacy guard: a forbidden term is on ${file}`);
  }
  for (const secret of SECRETS) {
    if (visible.includes(secret) || info.html.includes(secret)) throw new Error(`Privacy guard: a secret is on ${file}`);
  }
  for (const email of visible.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []) {
    if (!ALLOWED_EMAILS.has(email.toLowerCase())) throw new Error(`Privacy guard: unexpected email ${email} on ${file}`);
  }
}

/** What the screenshot shows, read from the page (for captions and the capture report). */
async function observe(page) {
  return page.evaluate(() => {
    const out = {};
    const shown = (el) => !!el && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) &&
      getComputedStyle(el).visibility !== 'hidden';
    const text = (sel) => {
      const el = document.querySelector(sel);
      return shown(el) ? el.innerText.trim() : undefined;
    };
    out.path = location.pathname;
    out.theme = document.documentElement.getAttribute('data-theme') || undefined;
    out.lang = document.documentElement.lang || undefined;
    out.dir = document.documentElement.dir || undefined;
    const pick = {
      status: '#status', wordInfo: '#wordInfo', dominant: '#v-dominant', current: '#v-emotion',
      emoji: '#emojiTray', account: '#accountNameLabel', loginButton: '#loginBtn', notice: '#noticeBanner',
      maintenance: '#maintenanceShell', loginError: '#loginError', registerError: '#registerError',
      forgotError: '#forgotError', feedbackError: '#feedbackError', settingsError: '#accountSettingsError',
      deleteError: '#deleteAccountError', crisisHotline: '#crisisHotline', crisisEmergency: '#crisisEmergency',
      journalDetailTitle: '#journalDetailTitle', journalDetailMeta: '#journalDetailMeta',
      journalDominant: '#journalDetailDominant', journalCurrent: '#journalDetailEmotion',
      journalBarnhart: '#journalDetailBarnhart', adminLoginError: '#admin-login-error',
      maintenanceChip: '#maintenance-status-chip', devPasswordError: '#dev-password-error',
      maintenanceError: '#maintenance-error', noticeError: '#notice-error', lexiconError: '#lexicon-error',
      feedbackCount: '#feedback-count', noticeList: '#notice-list', lexiconList: '#lexicon-file-list',
      feedbackView: '#feedback-view-content',
    };
    for (const [key, sel] of Object.entries(pick)) {
      const value = text(sel);
      if (value) out[key] = value.length > 600 ? `${value.slice(0, 600)}...` : value;
    }
    const bars = {};
    document.querySelectorAll('[id^="barv-"]').forEach((el) => {
      if (el.textContent.trim() !== '0.0%') bars[el.id.slice(5)] = el.textContent.trim();
    });
    if (Object.keys(bars).length) out.bars = bars;
    const dialogs = [...document.querySelectorAll('.overlay.show, .show[id$="-modal"], #admin-loading-overlay.show')]
      .map((el) => (el.querySelector('h1, h2, h3, .loadingTitle') || el).innerText.trim().split('\n')[0]);
    if (dialogs.length) out.dialogs = dialogs;
    const pinned = document.querySelectorAll('#pinnedJournalList .journalListItem').length;
    const all = document.querySelectorAll('#journalList .journalListItem').length;
    if (shown(document.getElementById('journalOverlay'))) {
      out.journal = { pinned, all, flagged: document.querySelectorAll('.journalListFlag').length };
    }
    const toggle = document.getElementById('maintenance-toggle');
    if (toggle && shown(document.getElementById('admin-dashboard'))) out.maintenanceSwitchOn = toggle.checked;
    return out;
  });
}

async function snap(page, file, title, opts = {}) {
  if (!opts.noSettle) await settle(page, opts.settleMs);
  await guard(page, file);
  const target = path.join(OUT, file);
  const shotOptions = { path: target, animations: opts.animations || 'disabled', caret: 'hide' };
  if (opts.element) {
    await page.locator(opts.element).screenshot(shotOptions);
  } else if (opts.fullPage || opts.fitDialog) {
    // The page background is "fixed", so a stitched full-page capture shows a seam.
    // Instead, make the viewport as tall as the page (or as the open dialog, whose
    // height is capped at the viewport height) for one plain screenshot.
    const size = page.viewportSize();
    const height = await page.evaluate((dialog) => {
      if (!dialog) return document.documentElement.scrollHeight;
      const el = document.querySelector(dialog);
      // 2rem between the dialog and the window edge + the overlay's own 1rem padding.
      return el ? Math.ceil(el.scrollHeight + 72) : 0;
    }, opts.fitDialog || '');
    const tall = height > size.height;
    if (tall) {
      await page.setViewportSize({ width: size.width, height });
      await page.waitForTimeout(300);
    }
    await page.screenshot(shotOptions);
    if (tall) await page.setViewportSize(size);
  } else {
    await page.screenshot(shotOptions);
  }
  const ctx = page.context().meta || {};
  const record = {
    file, title, viewport: ctx.viewport, colorScheme: ctx.colorScheme, browserLocale: ctx.locale,
    fullPage: !!opts.fullPage, fitDialog: opts.fitDialog, element: opts.element, note: opts.note, observed: await observe(page),
  };
  manifest.push(record);
  console.log(`saved ${file}`);
  return record;
}

async function analyze(page, text) {
  await page.fill('#text', text);
  await page.click('#analyze');
  await page.waitForFunction(() => {
    const button = document.getElementById('analyze');
    const status = (document.getElementById('status').textContent || '').trim();
    return !button.disabled && !/\.\.\.$/.test(status);
  }, null, { timeout: 30000 });
}

async function waitShown(page, selector, timeout = 15000) {
  await page.locator(selector).first().waitFor({ state: 'visible', timeout });
}

async function closeMenus(page) {
  await page.mouse.click(5, 5);
  await page.waitForTimeout(150);
}

async function signInUi(page, identifier, password, firstName) {
  await page.click('#loginBtn');
  await waitShown(page, '#authOverlayLogin.show');
  await page.fill('#loginIdentifier', identifier);
  await page.fill('#loginPassword', password);
  await page.click('#submitLogin');
  await waitShown(page, '#accountControl');
  await page.waitForFunction((name) => document.getElementById('accountNameLabel').textContent.trim() === name, firstName);
}

async function openAccountMenuItem(page, action) {
  await page.click('#accountBtn');
  await waitShown(page, '#accountMenu.open');
  await page.click(`#accountMenu .accountMenuItem[data-action="${action}"]`);
}

async function openJournal(page) {
  await openAccountMenuItem(page, 'journal');
  await waitShown(page, '#journalOverlay.show');
  await settle(page, 200);
}

async function openJournalEntry(page, matcher) {
  const row = typeof matcher === 'string'
    ? page.locator('#journalOverlay .journalListItem', { hasText: matcher }).first()
    : matcher;
  await row.click();
  await waitShown(page, '#journalDetail');
  await settle(page, 200);
}

async function adminSignIn(page, password, { waitForDashboard = true } = {}) {
  await page.fill('#admin-username', CREDS.ADMIN_USERNAME);
  await page.fill('#admin-password', password);
  await page.click('#admin-login-button');
  if (waitForDashboard) {
    await waitShown(page, '#admin-dashboard', 20000);
    await settle(page, 600);
  }
}

function runPython(args) {
  execFileSync(PYTHON, [path.join(HERE, 'seed_demo.py'), ...args], { stdio: 'inherit', env: process.env });
}

async function withDebug(name, fn) {
  try {
    await fn();
  } catch (error) {
    if (DEBUG_DIR && browser) {
      for (const ctx of browser.contexts()) {
        for (const page of ctx.pages()) {
          const file = path.join(DEBUG_DIR, `debug-${name}-${Date.now()}.png`);
          await page.screenshot({ path: file }).catch(() => {});
          console.error(`debug screenshot: ${file}`);
        }
      }
    }
    throw error;
  }
}

async function closeAll(...contexts) {
  for (const ctx of contexts) await ctx.close().catch(() => {});
}

// ------------------------------------------------------------------ live (GET page loads only)

async function phaseLive() {
  fs.mkdirSync(SAMPLES, { recursive: true });
  const origin = new URL(LIVE).origin;
  const siteStates = [];

  const loadHome = async (file, title, opts) => {
    const ctx = await newContext({ ...opts, origin, live: true });
    const page = await ctx.newPage();
    page.on('response', async (response) => {
      if (response.url() === `${origin}/api/site-state`) siteStates.push(await response.text().catch(() => ''));
    });
    const response = await page.goto(`${origin}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await snap(page, file, title, { note: 'Live production site, plain page load (GET only).' });
    const headers = response.headers();
    await closeAll(ctx);
    return headers;
  };

  const headers = await loadHome('00-live-01-home-desktop.png', 'Live site as deployed (desktop, dark)', {});
  await loadHome('00-live-02-home-desktop-light.png', 'Live site as deployed (desktop, light)', { colorScheme: 'light' });
  await loadHome('00-live-03-home-mobile.png', 'Live site as deployed (phone)', { viewport: 'mobile' });

  const adminCtx = await newContext({ origin, live: true });
  const adminPage = await adminCtx.newPage();
  await adminPage.goto(`${origin}/admin`, { waitUntil: 'networkidle' });
  await adminPage.evaluate(() => document.fonts.ready);
  await snap(adminPage, '00-live-04-admin-login.png', 'Live admin sign-in page (not signed in)',
    { note: 'Nothing typed. The greeting in admin.html was replaced with "Welcome, Admin" in the browser.' });

  // Text captures for the docs (public GETs; responses saved as received).
  const textGets = [
    ['/robots.txt', 'live-robots.txt'],
    ['/sitemap.xml', 'live-sitemap.xml'],
    ['/api/health', 'live-health.json'],
  ];
  for (const [urlPath, file] of textGets) {
    const response = await adminCtx.request.get(origin + urlPath);
    liveRequests.push(`GET ${urlPath} (text capture)`);
    fs.writeFileSync(path.join(SAMPLES, file), (await response.text()).trimEnd() + '\n');
  }
  await closeAll(adminCtx);
  if (siteStates.length) fs.writeFileSync(path.join(SAMPLES, 'live-site-state.json'), siteStates[0].trimEnd() + '\n');

  const kept = Object.entries(headers)
    .filter(([name]) => !['set-cookie', 'cookie', 'cf-ray', 'x-railway-request-id', 'x-request-id', 'x-hikari-trace'].includes(name))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => `${name}: ${value}`);
  fs.writeFileSync(path.join(SAMPLES, 'live-headers.txt'),
    `# Response headers of GET ${origin}/ on ${new Date().toISOString().slice(0, 10)} (cookies and request ids removed)\n` +
    kept.join('\n') + '\n');

  const nonGet = liveRequests.filter((line) => !line.startsWith('GET '));
  console.log(`Live requests sent (${liveRequests.length}):\n  ${liveRequests.join('\n  ')}`);
  if (nonGet.length) throw new Error(`Non-GET requests were attempted on the live site: ${nonGet.join(', ')}`);
}

// ------------------------------------------------------------------ local groups

async function groupGuest() {
  // 01 analyzer: home, typing, first result
  let ctx = await newContext();
  let page = await open(ctx, '/');
  await snap(page, '01-analyzer-01-home.png', 'Home page, empty analyzer (guest, dark)');
  await page.fill('#text', TEXT.joyLong);
  await snap(page, '01-analyzer-02-typing.png', 'Word counter while typing');
  await page.click('#analyze');
  await page.waitForFunction(() => !document.getElementById('analyze').disabled &&
    document.getElementById('status').textContent.trim() === 'Analysis complete');
  await snap(page, '01-analyzer-03-result-joy.png', 'Analysis result: mostly joy');
  await closeAll(ctx);

  const singles = [
    ['01-analyzer-04-result-mixed.png', 'Mixed feelings: bittersweet result', TEXT.mixed],
    ['01-analyzer-05-emotion-anger.png', 'Seven emotions: anger', TEXT.anger],
    ['01-analyzer-06-emotion-disgust.png', 'Seven emotions: disgust', TEXT.disgust],
    ['01-analyzer-07-emotion-fear.png', 'Seven emotions: fear', TEXT.fear],
    ['01-analyzer-08-emotion-joy.png', 'Seven emotions: joy', TEXT.joy],
    ['01-analyzer-09-emotion-sadness.png', 'Seven emotions: sadness', TEXT.sadness],
    ['01-analyzer-10-emotion-passion.png', 'Seven emotions: passion', TEXT.passion],
    ['01-analyzer-11-emotion-surprise.png', 'Seven emotions: surprise', TEXT.surprise],
    ['01-analyzer-12-intensity-low.png', 'Intensity: low fear', TEXT.fearLow],
    ['01-analyzer-13-intensity-high.png', 'Intensity: high fear', TEXT.fearHigh],
    ['01-analyzer-14-emphasis-plain.png', 'Emphasis off: plain sentence', TEXT.plain],
    ['01-analyzer-15-emphasis-caps.png', 'Emphasis on: capitals and exclamation marks', TEXT.caps],
    ['01-analyzer-16-input-spanish.png', 'Spanish input, English interface', TEXT.spanishInput],
    ['01-analyzer-17-input-portuguese.png', 'Portuguese input, English interface', TEXT.portugueseInput],
    ['01-analyzer-18-neutral.png', 'Neutral text', TEXT.neutral],
  ];
  for (const [file, title, text] of singles) {
    ctx = await newContext();
    page = await open(ctx, '/');
    await analyze(page, text);
    await snap(page, file, title);
    await closeAll(ctx);
  }

  ctx = await newContext();
  page = await open(ctx, '/');
  await page.click('#analyze');
  await waitShown(page, '#status.err');
  await snap(page, '01-analyzer-19-empty-error.png', 'Error: Analyze with no text');
  await closeAll(ctx);

  ctx = await newContext();
  page = await open(ctx, '/');
  await page.fill('#text', TEXT.wordLimit);
  await page.evaluate(() => { const el = document.getElementById('text'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  await page.keyboard.type(' And more words', { delay: 15 });
  await snap(page, '01-analyzer-20-word-limit.png', '250-word limit reached',
    { note: "After filling 250 words, ' And more words' was typed; the extra words were not accepted." });
  await closeAll(ctx);

  ctx = await newContext();
  page = await open(ctx, '/');
  await ctx.setOffline(true);
  await page.waitForTimeout(600);
  await snap(page, '01-analyzer-21-offline.png', 'Offline message', { noSettle: true });
  await ctx.setOffline(false);
  await closeAll(ctx);

  ctx = await newContext();
  page = await open(ctx, '/');
  await analyze(page, TEXT.lowSignal);
  await snap(page, '01-analyzer-22-low-signal-quirk.png', 'Known issue: low-signal message never shows');
  await closeAll(ctx);

  ctx = await newContext();
  page = await open(ctx, '/');
  await page.click('#helpBtn');
  await waitShown(page, '#overlay.show');
  await snap(page, '01-analyzer-23-about.png', 'About modal');
  await closeAll(ctx);

  ctx = await newContext({ colorScheme: 'light' });
  page = await open(ctx, '/');
  await analyze(page, TEXT.joyLong);
  await snap(page, '01-analyzer-24-light-theme.png', 'Light theme (guest follows the system setting)');
  await closeAll(ctx);

  ctx = await newContext({ viewport: 'mobile' });
  page = await open(ctx, '/');
  await snap(page, '01-analyzer-25-mobile-home.png', 'Phone layout, home');
  await analyze(page, TEXT.joyLong);
  await snap(page, '01-analyzer-26-mobile-result.png', 'Phone layout, result', { fullPage: true });
  await closeAll(ctx);

  ctx = await newContext({ viewport: 'mobile', colorScheme: 'light' });
  page = await open(ctx, '/');
  await analyze(page, TEXT.joyLong);
  await snap(page, '01-analyzer-27-mobile-light.png', 'Phone layout, light theme', { fullPage: true });
  await closeAll(ctx);

  // 02 safety: crisis panel with regional numbers (browser language sets the region)
  const crisis = async (file, title, opts) => {
    const c = await newContext(opts);
    const p = await open(c, '/');
    await p.fill('#text', TEXT.crisis);
    await p.click('#analyze');
    await waitShown(p, '#crisisOverlay.show', 30000);
    await p.waitForFunction(() => !document.getElementById('analyze').disabled);
    await snap(p, file, title);
    return { c, p };
  };
  let run = await crisis('02-safety-01-crisis-us.png', 'Crisis panel, United States numbers', { locale: 'en-US' });
  await run.p.click('#closeCrisis');
  await snap(run.p, '02-safety-07-after-close.png', 'Result behind the crisis panel');
  await closeAll(run.c);
  run = await crisis('02-safety-02-crisis-brazil.png', 'Crisis panel, Brazil numbers in Portuguese', { locale: 'pt-BR' });
  await closeAll(run.c);
  run = await crisis('02-safety-03-crisis-mexico.png', 'Crisis panel, Mexico numbers in Spanish', { locale: 'es-MX' });
  await closeAll(run.c);
  run = await crisis('02-safety-04-crisis-portugal.png', 'Crisis panel, Portugal numbers', { locale: 'pt-PT' });
  await closeAll(run.c);
  run = await crisis('02-safety-05-crisis-spain.png', 'Crisis panel, Spain numbers', { locale: 'es-ES' });
  await closeAll(run.c);
  run = await crisis('02-safety-06-crisis-mobile.png', 'Crisis panel on a phone', { locale: 'en-US', viewport: 'mobile' });
  await closeAll(run.c);

  // 06 language
  const pickLanguage = async (p, code) => {
    await p.click('#settingsBtn');
    await waitShown(p, '#settingsMenu.open');
    await p.click('#langToggle');
    await waitShown(p, '#langMenu.open');
    if (code) {
      await p.click(`#langMenu .langOption[data-locale="${code}"]`);
      await closeMenus(p);
    }
  };
  ctx = await newContext();
  page = await open(ctx, '/');
  await pickLanguage(page, null);
  await snap(page, '06-language-01-menu.png', 'Language menu');
  await page.click('#langMenu .langOption[data-locale="es"]');
  await closeMenus(page);
  await analyze(page, TEXT.spanishUi);
  await snap(page, '06-language-02-spanish.png', 'Interface in Spanish');
  await page.click('#loginBtn');
  await waitShown(page, '#authOverlayLogin.show');
  await snap(page, '06-language-06-partial-translation.png', 'Partial translation: sign-in stays English');
  await closeAll(ctx);

  ctx = await newContext({ locale: 'pt-BR' });
  page = await open(ctx, '/');
  await analyze(page, TEXT.portugueseUi);
  await snap(page, '06-language-03-portuguese.png', 'Interface in Portuguese from the browser language');
  await closeAll(ctx);

  ctx = await newContext();
  page = await open(ctx, '/');
  await pickLanguage(page, 'ar');
  await snap(page, '06-language-04-arabic-rtl.png', 'Arabic interface, right to left');
  await closeAll(ctx);

  ctx = await newContext();
  page = await open(ctx, '/');
  await pickLanguage(page, 'fr');
  await analyze(page, TEXT.french);
  await snap(page, '06-language-05-french-error.png', 'Known issue: analysis fails in French');
  await closeAll(ctx);
}

async function groupAccounts() {
  const ctx = await newContext();
  const page = await open(ctx, '/');
  await page.click('#loginBtn');
  await waitShown(page, '#authOverlayLogin.show');
  await snap(page, '04-accounts-01-login.png', 'Sign-in dialog');

  await page.fill('#loginIdentifier', EMMA.email);
  await page.fill('#loginPassword', wrongPassword());
  await page.click('#submitLogin');
  await waitShown(page, '#loginError:not(.hidden)');
  await snap(page, '04-accounts-02-login-error.png', 'Sign-in error');

  await page.click('#openRegisterFromLogin');
  await waitShown(page, '#authOverlayRegister.show');
  const fillRegister = async (password, confirm) => {
    await page.fill('#registerFirstName', MARCUS.first);
    await page.fill('#registerLastName', MARCUS.last);
    await page.fill('#registerUsername', MARCUS.username);
    await page.fill('#registerEmail', MARCUS.email);
    await page.fill('#registerPassword', password);
    await page.fill('#registerConfirmPassword', confirm);
  };
  await fillRegister(CREDS.MARCUS_PASSWORD, CREDS.MARCUS_PASSWORD);
  await snap(page, '04-accounts-03-register.png', 'Create-account form');

  await page.fill('#registerConfirmPassword', wrongPassword());
  await page.click('#submitRegister');
  await waitShown(page, '#registerError:not(.hidden)');
  await snap(page, '04-accounts-04-register-mismatch.png', 'Create-account error: passwords differ');

  await page.fill('#registerPassword', 'password123');
  await page.fill('#registerConfirmPassword', 'password123');
  await page.click('#submitRegister');
  await page.waitForFunction(() => {
    const el = document.getElementById('registerError');
    return !el.classList.contains('hidden') && el.textContent.trim() && el.textContent.trim() !== 'Passwords do not match.';
  });
  await snap(page, '04-accounts-05-register-weak.png', 'Create-account error: weak password');

  await fillRegister(CREDS.MARCUS_PASSWORD, CREDS.MARCUS_PASSWORD);
  await page.click('#submitRegister');
  await waitShown(page, '#accountControl', 20000);
  await page.waitForFunction(() => document.getElementById('accountNameLabel').textContent.trim() === 'Marcus');
  await snap(page, '04-accounts-06-signed-in.png', 'Signed in after sign-up', {
    note: 'The sign-up request itself answers HTTP 500 (the audit record cannot store date values) although the account is created; the page recovers by asking /api/auth/me.',
  });

  await page.click('#accountBtn');
  await waitShown(page, '#accountMenu.open');
  await snap(page, '04-accounts-07-account-menu.png', 'Account menu');
  await page.click('#accountMenu .accountMenuItem[data-action="journal"]');
  await waitShown(page, '#journalOverlay.show');
  await snap(page, '03-journal-01-empty-state.png', 'Empty journal (new user)');
  await page.click('#closeJournal');

  await openAccountMenuItem(page, 'logout');
  await waitShown(page, '#loginBtn');
  await snap(page, '04-accounts-08-signed-out.png', 'After sign-out');

  await page.click('#loginBtn');
  await waitShown(page, '#authOverlayLogin.show');
  await page.click('#openForgotFromLogin');
  await waitShown(page, '#authOverlayForgot.show');
  await page.fill('#forgotEmail', MARCUS.email);
  await page.fill('#forgotFirstName', MARCUS.first);
  await page.fill('#forgotLastName', MARCUS.last);
  await snap(page, '04-accounts-09-forgot-identity.png', 'Password reset, step 1: confirm identity');
  await page.click('#forgotContinue');
  await waitShown(page, '#forgotStepReset');
  await page.fill('#forgotNewPassword', CREDS.MARCUS_RESET_PASSWORD);
  await page.fill('#forgotConfirmPassword', CREDS.MARCUS_RESET_PASSWORD);
  await snap(page, '04-accounts-10-forgot-new-password.png', 'Password reset, step 2: new password');
  await page.click('#submitForgot');
  await waitShown(page, '#authOverlayLogin.show');
  await page.waitForFunction(() => /Password reset successful/.test(document.getElementById('loginError').textContent));
  await snap(page, '04-accounts-11-reset-success.png', 'Password reset success', { settleMs: 200 });

  let attempts = 0;
  for (; attempts < 8; attempts += 1) {
    await page.fill('#loginIdentifier', MARCUS.email);
    await page.fill('#loginPassword', wrongPassword());
    await page.click('#submitLogin');
    await page.waitForFunction(() => !document.getElementById('submitLogin').disabled);
    await page.waitForTimeout(150);
    if (/locked/i.test(await page.textContent('#loginError'))) break;
  }
  await snap(page, '04-accounts-12-lockout.png', 'Account lockout after repeated failures',
    { note: `Lockout message appeared on wrong-password attempt ${attempts + 1}.` });
  await closeAll(ctx);
  runPython(['clear-lockout', '--email', MARCUS.email]);

  // Password reset with details that match no account. Step 1 accepts any details; the
  // server checks them only when the new password is sent in step 2. Nothing changes.
  const resetCtx = await newContext();
  const resetPage = await open(resetCtx, '/');
  await resetPage.click('#loginBtn');
  await waitShown(resetPage, '#authOverlayLogin.show');
  await resetPage.click('#openForgotFromLogin');
  await waitShown(resetPage, '#authOverlayForgot.show');
  await resetPage.fill('#forgotEmail', MARCUS.email);
  await resetPage.fill('#forgotFirstName', MARCUS.first);
  await resetPage.fill('#forgotLastName', 'Brian');
  await resetPage.click('#forgotContinue');
  await waitShown(resetPage, '#forgotStepReset');
  const unusedPassword = wrongPassword();
  await resetPage.fill('#forgotNewPassword', unusedPassword);
  await resetPage.fill('#forgotConfirmPassword', unusedPassword);
  await resetPage.click('#submitForgot');
  await waitShown(resetPage, '#forgotError:not(.hidden)');
  await snap(resetPage, '04-accounts-15-reset-no-match.png', 'Password reset with details that match no account', {
    note: 'The last name was typed as "Brian" instead of "Bryan". No password was changed.',
  });
  await closeAll(resetCtx);

  const mobile = await newContext({ viewport: 'mobile' });
  const mobilePage = await open(mobile, '/');
  await mobilePage.click('#loginBtn');
  await waitShown(mobilePage, '#authOverlayLogin.show');
  await snap(mobilePage, '04-accounts-13-login-mobile.png', 'Sign-in on a phone');
  await closeAll(mobile);
}

async function groupEmma() {
  const ctx = await newContext();
  const page = await open(ctx, '/');
  await signInUi(page, EMMA.email, CREDS.EMMA_PASSWORD, 'Emma');
  // The "+" button shows as soon as a user is signed in; before any analysis it only
  // writes a status message.
  await page.click('#addJournalButton');
  await page.waitForFunction(() => /Run an analysis before adding/.test(document.getElementById('status').textContent));
  await snap(page, '03-journal-14-needs-analysis.png', 'Journal button pressed before any analysis');
  await analyze(page, TEXT.joyLong);
  await snap(page, '01-analyzer-28-signed-in-result.png', 'Signed-in analysis with journal and feedback buttons');

  await analyze(page, TEXT.faucet);
  await page.click('#addJournalButton');
  await waitShown(page, '#newJournalOverlay.show');
  await page.fill('#newJournalOverlay .journalEditArea', TEXT.faucetReflection);
  await snap(page, '03-journal-02-new-entry.png', 'New journal entry from an analysis');
  await page.click('#newJournalOverlay .actionsRow .btn');
  await page.locator('#newJournalOverlay').waitFor({ state: 'hidden' });

  await openJournal(page);
  await page.waitForFunction(() => document.querySelectorAll('#journalOverlay .journalListItem').length === 17);
  await snap(page, '03-journal-03-list.png', 'Journal list with pinned entries');

  await openJournalEntry(page, '12/14/2026');
  await snap(page, '03-journal-04-entry-detail.png', 'Journal entry detail with emotion snapshot');
  const scrolls = await page.evaluate(() => {
    const modal = document.querySelector('#journalOverlay .modal') || document.getElementById('journalOverlay');
    const candidates = [modal, document.getElementById('journalDetail'), document.getElementById('journalOverlay')];
    return candidates.some((el) => el && el.scrollHeight > el.clientHeight + 4);
  });
  if (scrolls) {
    await page.locator('#journalDetailText').scrollIntoViewIfNeeded();
    await snap(page, '03-journal-04-entry-detail-b.png', 'Journal entry detail, scrolled to the reflection',
      { note: 'The detail scrolls inside the dialog; this second view shows the rest.' });
  }

  await openJournalEntry(page, '12/7/2026');
  await snap(page, '03-journal-05-entry-detail-portuguese.png', 'Portuguese entry detail');

  await openJournalEntry(page, '12/11/2026');
  await waitShown(page, '#journalFlagButton');
  await snap(page, '02-safety-08-flagged-entry.png', 'Flagged journal entry');
  // Known issue: every overlay shares z-index 40 and the crisis dialog comes earlier in the
  // page than the journal, so the warning button opens the crisis dialog BEHIND the journal.
  await page.click('#journalFlagButton');
  await waitShown(page, '#crisisOverlay.show');
  const crisisHidden = await page.evaluate(() => {
    const button = document.getElementById('closeCrisis');
    const box = button.getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return !button.contains(top) && !!top.closest('#journalOverlay');
  });
  await snap(page, '02-safety-09-flag-crisis-behind-journal.png', 'Warning button opens the crisis dialog behind the journal', {
    note: crisisHidden
      ? 'Crisis overlay is shown but covered by the journal overlay (both z-index 40; the journal is later in the page).'
      : 'Crisis dialog was on top.',
  });
  if (crisisHidden) {
    await page.click('#closeJournal');
    await page.locator('#journalOverlay').waitFor({ state: 'hidden' });
    await snap(page, '02-safety-10-crisis-after-closing-journal.png', 'Crisis dialog visible once the journal is closed');
  }
  await page.click('#closeCrisis');
  await page.locator('#crisisOverlay').waitFor({ state: 'hidden' });
  if (crisisHidden) {
    const listLoaded = page.waitForResponse(
      (r) => new URL(r.url()).pathname === '/api/journals' && r.request().method() === 'GET', { timeout: 15000 },
    ).catch(() => null);
    await openJournal(page);
    await listLoaded;
    await settle(page, 300);
  }

  await openJournalEntry(page, page.locator('#journalList .journalListItem').first());
  await page.click('#journalEditMenu');
  await waitShown(page, '#journalEditMenuDropdown:not(.hidden)');
  await snap(page, '03-journal-06-actions-menu.png', 'Entry actions menu');

  await page.click('#journalEditButton');
  await page.locator('#journalDetailText').click();
  await page.locator('#journalDetailText').press('End');
  await page.evaluate(() => { const el = document.getElementById('journalDetailText'); el.setSelectionRange(el.value.length, el.value.length); });
  await page.keyboard.type(TEXT.faucetEdit);
  await snap(page, '03-journal-07-edit.png', "Editing an entry's reflection");
  await page.click('#saveJournalEdit');
  await page.locator('#journalDetailActionsRow').waitFor({ state: 'hidden' });

  await page.click('#journalEditMenu');
  await waitShown(page, '#journalEditMenuDropdown:not(.hidden)');
  await page.click('#journalPinToggleButton');
  await page.waitForFunction(() => document.querySelectorAll('#pinnedJournalList .journalListItem').length === 3);
  await snap(page, '03-journal-08-pinned.png', 'Pinning an entry');
  await page.click('#journalEditMenu');
  await waitShown(page, '#journalEditMenuDropdown:not(.hidden)');
  await page.click('#journalPinToggleButton');
  await page.waitForFunction(() => document.querySelectorAll('#pinnedJournalList .journalListItem').length === 2);

  await page.click('#journalEditMenu');
  await waitShown(page, '#journalEditMenuDropdown:not(.hidden)');
  await page.click('#journalDeleteButton');
  await waitShown(page, '#journalDeleteConfirmOverlay.show');
  await snap(page, '03-journal-09-delete-confirm.png', 'Delete confirmation');
  await page.click('#confirmJournalDelete');
  await page.waitForFunction(() => document.querySelectorAll('#journalOverlay .journalListItem').length === 16);
  await snap(page, '03-journal-10-after-delete.png', 'List after deleting');
  await page.click('#closeJournal');

  await openAccountMenuItem(page, 'settings');
  await waitShown(page, '#accountSettingsOverlay.show');
  await snap(page, '05-settings-01-account-settings.png', 'Account settings');
  await page.click('#accountLangToggle');
  await waitShown(page, '#accountLangMenu.open');
  await snap(page, '05-settings-02-language-menu.png', 'Account language picker');
  await page.click('#accountLangToggle');
  await page.click('#accountThemeToggle');
  await page.click('#saveAccountSettings');
  await page.locator('#accountSettingsOverlay').waitFor({ state: 'hidden' });
  await analyze(page, TEXT.joyLong);
  await snap(page, '05-settings-03-light-theme.png', 'Signed-in user switched to light theme');
  await openJournal(page);
  await snap(page, '03-journal-13-light.png', 'Journal in the light theme');
  await page.click('#closeJournal');
  await openAccountMenuItem(page, 'settings');
  await waitShown(page, '#accountSettingsOverlay.show');
  await page.click('#accountThemeToggle');
  await page.click('#saveAccountSettings');
  await page.locator('#accountSettingsOverlay').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'dark');

  await openAccountMenuItem(page, 'settings');
  await waitShown(page, '#accountSettingsOverlay.show');
  await page.click('#openDeleteAccount');
  await waitShown(page, '#deleteAccountOverlay.show');
  await snap(page, '05-settings-04-delete-account.png', 'Delete-account confirmation');
  await page.fill('#deleteAccountPassword', CREDS.EMMA_PASSWORD);
  await page.check('#deleteConfirmUnderstand');
  await page.check('#deleteConfirmSure');
  await page.waitForFunction(() => !document.getElementById('confirmDeleteAccount').disabled);
  await snap(page, '05-settings-05-delete-ready.png', 'Delete-account button enabled',
    { note: 'Cancelled right after the screenshots; the account was not deleted.' });
  // The same dialog with a wrong password: the server refuses and nothing is deleted.
  const notEmmasPassword = wrongPassword();
  await page.fill('#deleteAccountPassword', notEmmasPassword);
  if ((await page.inputValue('#deleteAccountPassword')) !== notEmmasPassword) {
    throw new Error('the delete-account password field was not replaced');
  }
  await page.waitForFunction(() => !document.getElementById('confirmDeleteAccount').disabled);
  await page.click('#confirmDeleteAccount');
  await waitShown(page, '#deleteAccountError:not(.hidden)');
  await snap(page, '05-settings-06-delete-wrong-password.png', 'Delete account refused: wrong password',
    { note: 'A random wrong password was entered; the account was not deleted.' });
  await page.click('#cancelDeleteAccount');
  await page.locator('#deleteAccountOverlay').waitFor({ state: 'hidden' });

  // Known issue: an account can only store English, Spanish or Portuguese.
  await openAccountMenuItem(page, 'settings');
  await waitShown(page, '#accountSettingsOverlay.show');
  await page.click('#accountLangToggle');
  await waitShown(page, '#accountLangMenu.open');
  await page.click('#accountLangMenu .langOption[data-locale="fr"]');
  await page.click('#saveAccountSettings');
  await waitShown(page, '#accountSettingsError:not(.hidden)');
  await snap(page, '05-settings-07-language-not-saved.png', 'Known issue: French cannot be saved to the account',
    { note: 'The page switched to French as soon as French was picked; the save was refused and nothing was stored.' });
  await closeAll(ctx);

  const mobile = await newContext({ viewport: 'mobile' });
  const mobilePage = await open(mobile, '/');
  await signInUi(mobilePage, EMMA.email, CREDS.EMMA_PASSWORD, 'Emma');
  await openJournal(mobilePage);
  await mobilePage.waitForFunction(() => document.querySelectorAll('#journalOverlay .journalListItem').length === 16);
  await snap(mobilePage, '03-journal-11-mobile-list.png', 'Journal on a phone');
  await openJournalEntry(mobilePage, '12/14/2026');
  await mobilePage.locator('#journalDetail').scrollIntoViewIfNeeded();
  await snap(mobilePage, '03-journal-12-mobile-detail.png', 'Journal entry on a phone');
  await closeAll(mobile);
}

async function groupFeedback() {
  const ctx = await newContext();
  const page = await open(ctx, '/');
  await analyze(page, TEXT.mixed);
  await waitShown(page, '#entryHelpBtn');
  await snap(page, '07-feedback-01-help-button.png', 'Feedback entry point for guests');
  await page.click('#entryHelpBtn');
  await waitShown(page, '#feedbackOverlay.show');
  await snap(page, '07-feedback-02-modal.png', 'Feedback dialog', { fitDialog: '#feedbackOverlay .modal' });
  await page.click('#submitFeedback');
  await waitShown(page, '#feedbackError:not(.hidden)');
  await snap(page, '07-feedback-03-required.png', 'Feedback required', { fitDialog: '#feedbackOverlay .modal' });
  await page.fill('#feedbackText', FEEDBACK.fb1);
  await snap(page, '07-feedback-04-filled.png', 'Feedback written', { fitDialog: '#feedbackOverlay .modal' });
  await page.click('#submitFeedback');
  await page.waitForFunction(() => /Feedback submitted/.test(document.getElementById('status').textContent));
  await snap(page, '07-feedback-05-submitted.png', 'Feedback sent');
  await closeAll(ctx);

  const emma = await newContext();
  const emmaPage = await open(emma, '/');
  await signInUi(emmaPage, EMMA.email, CREDS.EMMA_PASSWORD, 'Emma');
  await analyze(emmaPage, TEXT.joyLong);
  await emmaPage.click('#loggedInHelpBtn');
  await waitShown(emmaPage, '#feedbackOverlay.show');
  await snap(emmaPage, '07-feedback-06-signed-in-help.png', 'Feedback button for signed-in users',
    { note: 'Cancelled without sending.', fitDialog: '#feedbackOverlay .modal' });
  await emmaPage.click('#cancelFeedback');
  await closeAll(emma);

  // Three more anonymous feedback items through the API, so the admin views have data.
  const api = await newContext();
  for (const item of FEEDBACK.api) {
    const analysis = await api.request.post(`${BASE}/api/analyze`, {
      data: { text: item.text, locale: item.locale, region: 'US', token: '5000' },
    });
    const body = await analysis.json();
    const sent = await api.request.post(`${BASE}/api/feedback`, {
      data: { entry_text: item.text, analysis_json: body.data, feedback_text: item.feedback },
    });
    if (!sent.ok()) throw new Error(`feedback API answered ${sent.status()}`);
  }
  console.log('Added 3 anonymous feedback items through the API (4 in total).');
  await closeAll(api);
}

async function groupAdmin() {
  const admin = await newContext();
  const page = await open(admin, '/admin');
  await snap(page, '09-admin-01-login.png', 'Admin sign-in');

  await adminSignIn(page, wrongPassword(), { waitForDashboard: false });
  await waitShown(page, '#admin-login-error:not(.hidden)');
  await snap(page, '09-admin-02-login-error.png', 'Admin sign-in error');

  await adminSignIn(page, CREDS.ADMIN_PASSWORD, { waitForDashboard: false });
  await waitShown(page, '#admin-loading-overlay.show');
  await page.waitForTimeout(1000);
  await snap(page, '09-admin-03-loading.png', 'Admin loading screen',
    { noSettle: true, animations: 'allow', note: 'Taken about one second into the three-second loading screen.' });
  await waitShown(page, '#admin-dashboard', 20000);
  await settle(page, 800);
  await snap(page, '09-admin-04-dashboard.png', 'Admin dashboard (deployed app)', { fullPage: true });

  await page.fill('#maintenance-message', MAINTENANCE_MESSAGE);
  await page.click('label.toggleSwitch');
  await waitShown(page, '#dev-password-modal.show');
  await snap(page, '09-admin-05-maintenance-password.png', 'Maintenance needs the developer password');
  await page.fill('#dev-password-input', wrongPassword());
  await page.click('#dev-password-confirm');
  await waitShown(page, '#dev-password-error:not(.hidden)');
  await snap(page, '09-admin-06-maintenance-password-error.png', "Known issue: '[object Object]' error");
  await page.click('#dev-password-cancel');
  await page.locator('#dev-password-modal').waitFor({ state: 'hidden' });

  await page.click('label.toggleSwitch');
  await waitShown(page, '#dev-password-modal.show');
  await page.fill('#dev-password-input', CREDS.DEV_PASSWORD);
  await page.click('#dev-password-confirm');
  await page.locator('#dev-password-modal').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.getElementById('maintenance-status-chip').textContent.trim() === 'Offline');
  await snap(page, '09-admin-07-maintenance-on.png', 'Maintenance switched on');

  for (const [viewport, file, title] of [
    ['desktop', '08-site-03-maintenance.png', 'Maintenance mode as a visitor sees it'],
    ['mobile', '08-site-04-maintenance-mobile.png', 'Maintenance mode on a phone'],
  ]) {
    const visitor = await newContext({ viewport });
    const visitorPage = await open(visitor, '/');
    await waitShown(visitorPage, '#maintenanceShell');
    await snap(visitorPage, file, title);
    await closeAll(visitor);
  }

  // A fresh admin page (same as reloading /admin): the switch reads the wrong state.
  const second = await newContext();
  const secondPage = await open(second, '/admin');
  await adminSignIn(secondPage, CREDS.ADMIN_PASSWORD);
  await snap(secondPage, '09-admin-12-reload-state.png', 'Known issue: switch state after reload', {
    note: 'A second admin page opened while maintenance was on (equivalent to reloading /admin and signing in again).',
  });
  await closeAll(second);

  await page.click('label.toggleSwitch');
  await page.waitForFunction(() => document.getElementById('maintenance-status-chip').textContent.trim() === 'Online');
  const state = await (await admin.request.get(`${BASE}/api/site-state`)).json();
  if (state.data.maintenance_mode) throw new Error('maintenance is still on');

  await page.fill('#notice-text', NOTICES.n1);
  await page.uncheck('#notice-active');
  await page.click('#add-notice-button');
  await page.waitForFunction(() => document.getElementById('notice-text').value === '');
  await page.fill('#notice-text', NOTICES.n2);
  if (!(await page.isChecked('#notice-active'))) await page.check('#notice-active');
  await snap(page, '09-admin-08-notice-form.png', 'Adding a site notice',
    { note: 'An inactive notice (scheduled upgrades) was added first through the same form.' });
  await page.click('#add-notice-button');
  await page.waitForFunction(() => document.getElementById('notice-text').value === '');

  for (const [viewport, file, title] of [
    ['desktop', '08-site-01-notice-banner.png', 'Site notice banner'],
    ['mobile', '08-site-02-notice-banner-mobile.png', 'Notice banner on a phone'],
  ]) {
    const visitor = await newContext({ viewport });
    const visitorPage = await open(visitor, '/');
    await waitShown(visitorPage, '#noticeBanner');
    await snap(visitorPage, file, title);
    await closeAll(visitor);
  }

  await page.selectOption('#lexicon-language', 'en');
  await page.setInputFiles('#lexicon-file', DEMO_LEXICON);
  const lexiconPanel = 'section.adminPanel:has(#lexicon-file)';
  await snap(page, '09-admin-09-lexicon-upload.png', 'Uploading a lexicon file', { element: lexiconPanel });
  const upload = page.waitForResponse((r) => r.url().endsWith('/api/admin/lexicons/upload'));
  await page.click('#upload-lexicon-button');
  const uploaded = await upload;
  if (!uploaded.ok()) throw new Error(`lexicon upload answered ${uploaded.status()}`);
  await settle(page, 300);
  const listText = (await page.locator('#lexicon-file-list').innerText()).trim();
  await snap(page, '09-admin-10-lexicon-after-upload.png', 'Known issue: uploaded lexicon not listed', {
    element: lexiconPanel,
    note: `The upload answered HTTP ${uploaded.status()}, but the list still reads "${listText}".`,
  });

  await page.click('#view-feedback-button'); // never the Download button: it deletes all feedback
  await waitShown(page, '#feedback-view-modal.show');
  await snap(page, '09-admin-11-feedback-viewer-empty.png', 'Known issue: empty feedback viewer');
  await page.click('#close-feedback-view');

  // Disabling an account exists only in the API; use the admin's own session.
  const users = await (await admin.request.get(`${BASE}/api/admin/users?per_page=50`)).json();
  const list = Array.isArray(users.data) ? users.data : (users.data.users || users.data.items || []);
  const marcus = list.find((u) => u.email === MARCUS.email);
  if (!marcus) throw new Error('Marcus not found in /api/admin/users');
  const disabled = await admin.request.post(`${BASE}/api/admin/users/${marcus.id}/disable`, { data: { reason: 'Demo: temporarily disabled' } });
  if (!disabled.ok()) throw new Error(`disable answered ${disabled.status()}`);
  const visitor = await newContext();
  const visitorPage = await open(visitor, '/');
  await visitorPage.click('#loginBtn');
  await waitShown(visitorPage, '#authOverlayLogin.show');
  await visitorPage.fill('#loginIdentifier', MARCUS.email);
  await visitorPage.fill('#loginPassword', CREDS.MARCUS_RESET_PASSWORD);
  await visitorPage.click('#submitLogin');
  await waitShown(visitorPage, '#loginError:not(.hidden)');
  await snap(visitorPage, '04-accounts-14-disabled.png', 'Disabled account message',
    { note: 'Marcus was disabled through POST /api/admin/users/<id>/disable and enabled again right after.' });
  const enabled = await admin.request.post(`${BASE}/api/admin/users/${marcus.id}/enable`, { data: {} });
  if (!enabled.ok()) throw new Error(`enable answered ${enabled.status()}`);

  await visitorPage.goto(`${BASE}/this-page-does-not-exist`, { waitUntil: 'networkidle' });
  await snap(visitorPage, '08-site-05-unknown-path.png', 'Unknown page address');
  await visitorPage.goto(`${BASE}/api/this-does-not-exist`, { waitUntil: 'networkidle' });
  await snap(visitorPage, '08-site-06-api-not-found.png', 'Unknown API address');
  await visitorPage.goto(`${BASE}/images/missing-file.png`, { waitUntil: 'networkidle' });
  await snap(visitorPage, '08-site-07-missing-file.png', 'Missing file');
  await closeAll(visitor, admin);
}

async function phaseLegacy() {
  const ctx = await newContext({ origin: LEGACY });
  const page = await open(ctx, '/admin', LEGACY);
  await adminSignIn(page, CREDS.ADMIN_PASSWORD);
  await settle(page, 800);
  const note = 'Captured from the original single-file server (server.py), which the admin page was written for; not the deployed app.';
  await snap(page, '09-admin-13-legacy-dashboard.png', 'Admin dashboard as designed (original server)', { fullPage: true, note });
  await page.click('#view-feedback-button'); // never the Download button: it deletes all feedback
  await waitShown(page, '#feedback-view-modal.show');
  await snap(page, '09-admin-14-legacy-feedback-document.png', 'Feedback Document viewer (original server)', { note });
  await page.click('#close-feedback-view');
  await snap(page, '09-admin-15-legacy-notices.png', 'Notices panel close-up (original server)', {
    element: 'section.adminPanel:has(#notice-list)', note,
  });
  await closeAll(ctx);
}

// ------------------------------------------------------------------ main

const GROUPS = {
  live: phaseLive,
  guest: groupGuest,
  accounts: groupAccounts,
  emma: groupEmma,
  feedback: groupFeedback,
  admin: groupAdmin,
  legacy: phaseLegacy,
};
const EXPAND = { local: ['guest', 'accounts', 'emma', 'feedback', 'admin'] };

async function main() {
  const requested = process.argv.slice(2).flatMap((name) => EXPAND[name] || [name]);
  if (!requested.length || requested.some((name) => !GROUPS[name])) {
    console.error('usage: node tools/screenshots/capture.mjs live | local | legacy | <group> ...');
    console.error(`groups: ${Object.keys(GROUPS).join(', ')}`);
    process.exit(2);
  }
  // Credentials are needed for the local groups; for "live" they only feed the privacy guard.
  if (requested.some((name) => name !== 'live') || process.env.INTUNED_PRIVATE_DIR) loadCredentials();
  loadForbiddenTerms();
  fs.mkdirSync(OUT, { recursive: true });
  if (DEBUG_DIR) fs.mkdirSync(DEBUG_DIR, { recursive: true });
  browser = await chromium.launch();
  try {
    for (const name of requested) {
      console.log(`== ${name}`);
      await withDebug(name, GROUPS[name]);
    }
  } finally {
    await browser.close();
    if (MANIFEST) {
      let previous = [];
      if (fs.existsSync(MANIFEST)) previous = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
      const files = new Set(manifest.map((m) => m.file));
      const merged = [...previous.filter((m) => !files.has(m.file)), ...manifest]
        .sort((a, b) => a.file.localeCompare(b.file));
      fs.writeFileSync(MANIFEST, JSON.stringify(merged, null, 2) + '\n');
    }
  }
  console.log(`Done: ${manifest.length} screenshots in ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
