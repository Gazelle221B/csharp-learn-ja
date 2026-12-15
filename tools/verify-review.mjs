import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';
import { startStaticServer } from './static-server.mjs';

// Checks dist/ after a build; REVIEW_DIST_DIR can point to an isolated build during shared work.
const root = fileURLToPath(new URL('../', import.meta.url));
const buildRoot = process.env.REVIEW_DIST_DIR ?? path.join(root, 'dist');
const screenshots = process.env.REVIEW_SCREENSHOTS_DIR;
const progressKey = 'cslearn:v1';
const reviewKey = 'cslearn:review:v1';
const first = { page: 'get-started/01-what-is-csharp', quiz: 'gs-01-quiz' };
const second = { page: 'get-started/02-setup', quiz: 'gs-02-quiz' };
let passed = 0;
let imageCount = 0;

async function check(name, run) {
  await run();
  passed++;
  console.log(`成功 ${name}`);
}

async function screenshot(page, name, locator) {
  if (!screenshots) return;
  const options = { path: path.join(screenshots, `${name}.png`), animations: 'disabled' };
  if (locator) await locator.screenshot({ ...options,
    style: 'header.header, mobile-starlight-toc, .sl-menu-button, [data-return-ticket] { visibility: hidden !important; }' });
  else await page.screenshot({ ...options, fullPage: false });
  imageCount++;
}

async function noOverflow(page, description) {
  const { scroll, client } = await page.locator('html').evaluate((element) => ({
    scroll: element.scrollWidth, client: element.clientWidth,
  }));
  assert.ok(scroll <= client + 1, `${description}: horizontal overflow ${scroll} > ${client}`);
}

/** Every visible button, link and choice in `locator` can be pressed with a 48px target. */
async function bigTargets(locator, description) {
  const boxes = await locator.evaluateAll((elements) => elements.filter((element) => element.getClientRects().length)
    .map((element) => {
      const box = element.getBoundingClientRect();
      return { text: element.textContent.trim(), width: box.width, height: box.height };
    }));
  assert.ok(boxes.length, `${description}: nothing to press`);
  for (const box of boxes) assert.ok(box.width >= 48 && box.height >= 48, `${description} 「${box.text}」: ${box.width} x ${box.height}`);
}

async function contrast(locator) {
  return locator.evaluate((element) => {
    const luminance = (color) => {
      const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((value) => {
        const channel = Number(value) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    let surface = element;
    while (surface && getComputedStyle(surface).backgroundColor.match(/[\d.]+/g)?.[3] === '0') surface = surface.parentElement;
    const [low, high] = [luminance(getComputedStyle(element).color),
      luminance(getComputedStyle(surface ?? document.body).backgroundColor)].sort((a, b) => a - b);
    return (high + 0.05) / (low + 0.05);
  });
}

async function newPage(browser, site, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', ...options });
  const errors = [];
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    return /^(data|blob|about):/.test(url) || url.startsWith(site.origin + '/')
      ? route.continue() : route.abort();
  });
  // Reviews must not send anything anywhere: every request stays on the local copy of the site.
  context.on('request', (request) => {
    const url = request.url();
    if (!/^(data|blob|about):/.test(url) && !url.startsWith(site.origin + '/')) outside.push(url);
  });
  const page = await context.newPage();
  const watch = (target) => {
    target.on('pageerror', (error) => errors.push(error.message));
    target.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  };
  watch(page);
  context.on('page', watch);
  return { context, page, errors, outside };
}

const open = async (page, site, id = '', hash = '') => {
  const response = await page.goto(`${site.url}${id ? `${id}/` : ''}${hash}`, { waitUntil: 'networkidle' });
  assert.equal(response?.status(), 200);
};
const quizOf = (page, quiz) => page.locator(`learn-quiz[data-quiz-id="${quiz}"]`);
const stored = (page, key) => page.evaluate((key) => localStorage.getItem(key), key);
const reviewOf = async (page) => JSON.parse(await stored(page, reviewKey) ?? 'null');
const progressOf = async (page) => JSON.parse(await stored(page, progressKey) ?? '{}');
/** The browser's own calendar day, the same way the site counts days. */
const dayIn = (page, offset = 0) => page.evaluate((offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}, offset);
/** Noon today in the browser, read before the clock is faked; later days add whole days to it. */
const noonToday = (page) => page.evaluate(() => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime();
});

/** Replace saved data but keep the chosen theme. */
async function seed(page, { review, progress } = {}) {
  await page.evaluate(({ progressKey, reviewKey, review, progress }) => {
    const theme = localStorage.getItem('starlight-theme');
    localStorage.clear();
    sessionStorage.clear();
    if (theme) localStorage.setItem('starlight-theme', theme);
    const write = (key, value) => value !== undefined && localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    write(progressKey, progress);
    write(reviewKey, review);
  }, { progressKey, reviewKey, review, progress });
}

const plan = (quizzes) => ({ v: 1, quizzes });

/** Answer the visible question with the mouse; `correct` picks the right choice or the one after it. */
async function answer(quiz, correct) {
  const question = quiz.locator('fieldset:not([hidden])');
  const right = Number(await question.getAttribute('data-answer'));
  const count = await question.locator('input[type="radio"]').count();
  await question.locator('label.quiz-choice').nth(correct ? right : (right + 1) % count).click();
  await quiz.locator('[data-answer-quiz]').click();
  await quiz.locator('[data-next-quiz]').click();
}

/** The same with the keyboard only, starting from the question that has focus. */
async function answerByKeyboard(page, quiz, correct) {
  const question = quiz.locator('fieldset:not([hidden])');
  assert.equal(await question.locator('legend').evaluate((element) => element === document.activeElement), true,
    'Each question starts with keyboard focus on its text');
  const right = Number(await question.getAttribute('data-answer'));
  const count = await question.locator('input[type="radio"]').count();
  const choice = correct ? right : (right + 1) % count;
  await page.keyboard.press('Tab');
  if (choice === 0) await page.keyboard.press('Space');
  for (let i = 0; i < choice; i++) await page.keyboard.press('ArrowDown');
  assert.equal(await question.locator('input[type="radio"]').nth(choice).isChecked(), true);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await quiz.locator('[data-next-quiz]').waitFor({ state: 'visible' });
  await page.keyboard.press('Enter');
}

async function questionKeys(browser, site) {
  const { context, page } = await newPage(browser, site);
  try {
    const keys = {};
    for (const { page: id, quiz } of [first, second]) {
      await open(page, site, id);
      keys[quiz] = await quizOf(page, quiz).locator('fieldset').evaluateAll((sets) => sets.map((set) => set.dataset.questionKey));
      assert.ok(keys[quiz].length >= 2 && keys[quiz].every((key) => /^q[0-9a-z]+(-\d+)?$/.test(key)), `${quiz} keys`);
      assert.equal(new Set(keys[quiz]).size, keys[quiz].length);
    }
    return keys;
  } finally {
    await context.close();
  }
}

function finish(prefix, errors, outside) {
  return check(`${prefix} pages report no errors and nothing leaves the site`, async () => {
    assert.deepEqual(errors, []);
    assert.deepEqual(outside, []);
  });
}

async function runLayout(browser, site, keys, width, theme) {
  const prefix = `${width}-${theme}`;
  const { context, page, errors, outside } = await newPage(browser, site, { viewport: { width, height: 900 }, colorScheme: theme });
  try {
    await open(page, site);
    await page.evaluate((theme) => { localStorage.clear(); localStorage.setItem('starlight-theme', theme); }, theme);
    await open(page, site);
    await check(`${prefix} a first-time reader sees no review entry`, async () => {
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      await page.locator('[data-progress-overview] [data-resume]').waitFor();
      assert.equal(await page.locator('[data-review-entry]').count(), 1);
      assert.equal(await page.locator('[data-review-entry]').isVisible(), false);
      await noOverflow(page, `${prefix} home`);
    });

    const [today, yesterday] = [await dayIn(page), await dayIn(page, -1)];
    await seed(page, { review: plan({
      [first.quiz]: { page: first.page, items: {
        [keys[first.quiz][0]]: { stage: 0, due: today },
        [keys[first.quiz][1]]: { stage: 1, due: today },
      } },
      [second.quiz]: { page: second.page, items: { [keys[second.quiz][0]]: { stage: 2, due: yesterday } } },
    }) });
    await open(page, site);
    const entry = page.locator('[data-review-entry]');
    await check(`${prefix} home shows one quiet entry with today's count inside the progress panel`, async () => {
      await entry.waitFor({ state: 'visible' });
      assert.match(await entry.innerText(), /今日の復習\s*3\s*問/);
      assert.equal(await page.locator('[data-progress-overview] [data-review-entry]').count(), 1);
      assert.ok((await entry.getAttribute('href')).endsWith(`/csharp-learn-ja/${first.page}/#review-${first.quiz}`));
      await bigTargets(entry, `${prefix} entry`);
      await noOverflow(page, `${prefix} home with reviews`);
      await page.locator('[data-progress-overview]').scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-home`, page.locator('[data-progress-overview]'));
    });

    const quiz = quizOf(page, first.quiz);
    await check(`${prefix} the entry opens only today's questions in the original unit`, async () => {
      await entry.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(`**/${first.page}/#review-${first.quiz}`);
      await quiz.locator('[data-review-banner]').waitFor({ state: 'visible' });
      assert.match(await quiz.locator('[data-review-text]').innerText(), /今日の復習（このページの 2 問）/);
      assert.match(await quiz.locator('[data-review-group]').innerText(), /この組は 2 問。ほかに 1 問/);
      assert.match(await quiz.locator('[data-question-number]').innerText(), /復習\s*1\s*\/\s*2\s*問/);
      assert.equal(await quiz.locator('fieldset:not([hidden])').getAttribute('data-question-key'), keys[first.quiz][0]);
      assert.equal(await quiz.locator('a[href="#_top"]').isVisible(), true, 'The lesson text can be read again');
      await bigTargets(quiz.locator('button, a, .quiz-choice'), `${prefix} review question`);
      assert.ok(await contrast(quiz.locator('[data-review-text]')) >= 4.5, 'Review note text contrast');
      await noOverflow(page, `${prefix} review`);
      await screenshot(page, `${prefix}-review`, quiz);
    });
    await check(`${prefix} keyboard answers lead to a retry and the next review`, async () => {
      await answerByKeyboard(page, quiz, false);
      await answerByKeyboard(page, quiz, true);
      assert.equal(await quiz.locator('[data-quiz-score]').evaluate((element) => element === document.activeElement), true);
      assert.match(await quiz.locator('[data-quiz-score]').innerText(), /今日の復習:\s*1\s*\/\s*2\s*問正解/);
      assert.match(await quiz.locator('[data-retry-wrong]').innerText(), /間違えた\s*1\s*問を解き直す/);
      const next = quiz.locator('[data-quiz-summary] [data-review-next]');
      assert.match(await next.innerText(), /次の復習へ（あと 1 問）/);
      assert.ok((await next.getAttribute('href')).endsWith(`/${second.page}/#review-${second.quiz}`));
      await page.keyboard.press('Tab');
      assert.equal(await quiz.locator('[data-retry-wrong]').evaluate((element) => element === document.activeElement), true);
      await bigTargets(quiz.locator('[data-quiz-summary] :is(button, a)'), `${prefix} summary`);
      assert.ok(await contrast(next) >= 4.5, 'Next review link contrast');
      await noOverflow(page, `${prefix} summary`);
      await screenshot(page, `${prefix}-summary`, quiz);
    });
    await finish(prefix, errors, outside);
  } finally {
    await context.close();
  }
}

async function runRetryAndSchedule(browser, site, keys) {
  const { context, page, errors, outside } = await newPage(browser, site);
  const quiz = quizOf(page, first.quiz);
  const total = keys[first.quiz].length;
  try {
    await open(page, site);
    await seed(page);
    await open(page, site, first.page);
    await check('a partly right run offers to retry only the missed question, with its answer hidden', async () => {
      assert.equal(await quiz.locator('[data-question-number]').innerText(), `1 / ${total} 問`);
      for (const correct of [false, ...Array(total - 1).fill(true)]) await answer(quiz, correct);
      assert.equal(await quiz.locator('[data-quiz-score]').innerText(), `${total - 1} / ${total} 問正解`);
      assert.equal(await quiz.locator('[data-review-banner]').isVisible(), false, 'A normal visit shows no review note');
      assert.equal(await quiz.locator('[data-quiz-summary] [data-review-next]').isVisible(), false);
      assert.equal((await progressOf(page)).quizzes?.[first.quiz], undefined);
      await quiz.locator('[data-retry-wrong]').click();
      const question = quiz.locator('fieldset:not([hidden])');
      assert.equal(await question.getAttribute('data-question-key'), keys[first.quiz][0]);
      assert.equal(await question.locator('input:checked').count(), 0);
      assert.equal(await question.locator('[data-explanation]').isVisible(), false);
      assert.equal(await quiz.locator('[data-quiz-status]').innerText(), '');
      assert.match(await quiz.locator('[data-question-number]').innerText(), /解き直し\s*1\s*\/\s*1\s*問/);
      await answer(quiz, true);
      assert.match(await quiz.locator('[data-quiz-score]').innerText(), /解き直し:\s*1\s*\/\s*1\s*問正解/);
      assert.equal(await quiz.locator('[data-retry-wrong]').isVisible(), false);
    });
    await check('right answers in a retry do not earn the all-correct mark', async () => {
      assert.equal((await progressOf(page)).quizzes?.[first.quiz], undefined);
      assert.equal(await quiz.locator('[data-quiz-complete]').isVisible(), false);
    });
    await check('“もう一度” still runs every question and a full right run earns the mark', async () => {
      await quiz.locator('[data-retry-quiz]').click();
      assert.equal(await quiz.locator('[data-question-number]').innerText(), `1 / ${total} 問`);
      for (let i = 0; i < total; i++) await answer(quiz, true);
      assert.equal(await quiz.locator('[data-quiz-score]').innerText(), `${total} / ${total} 問正解`);
      assert.equal((await progressOf(page)).quizzes[first.quiz], total);
      await quiz.locator('[data-quiz-complete]').waitFor({ state: 'visible' });
    });
    const tomorrow = await dayIn(page, 1);
    const noon = await noonToday(page);
    await check('the schedule keeps ids and days only, and the same day never counts twice', async () => {
      const raw = await stored(page, reviewKey);
      assert.match(raw, /^[\x20-\x7e]*$/, 'No question, choice or explanation text is saved');
      const saved = JSON.parse(raw);
      assert.deepEqual(Object.keys(saved), ['v', 'quizzes']);
      assert.deepEqual(Object.keys(saved.quizzes), [first.quiz]);
      assert.equal(saved.quizzes[first.quiz].page, first.page);
      assert.deepEqual(Object.keys(saved.quizzes[first.quiz].items).sort(), [...keys[first.quiz]].sort());
      for (const item of Object.values(saved.quizzes[first.quiz].items)) assert.deepEqual(item, { stage: 1, due: tomorrow });
    });

    const entry = page.locator('[data-review-entry]');
    /** Open the home page on a later day and return whether today's review is offered. */
    const homeOn = async (offset) => {
      // A daylight-saving hour cannot move noon onto another day.
      await context.clock.setFixedTime(noon + offset * 86_400_000);
      await open(page, site);
      await page.locator('[data-progress-overview] [data-resume]').waitFor();
      return entry.isVisible();
    };
    const reviewAll = async (offset) => {
      assert.equal(await homeOn(offset), true, `day +${offset} should offer a review`);
      assert.match(await entry.innerText(), new RegExp(`今日の復習\\s*${total}\\s*問`));
      await entry.click();
      await quiz.locator('[data-review-banner]').waitFor({ state: 'visible' });
      for (let i = 0; i < total; i++) await answer(quiz, true);
      assert.match(await quiz.locator('[data-quiz-score]').innerText(), new RegExp(`今日の復習:\\s*${total}\\s*/\\s*${total}\\s*問正解`));
      assert.equal(await quiz.locator('[data-review-done]').isVisible(), true);
      assert.equal(await quiz.locator('[data-quiz-summary] [data-review-next]').isVisible(), false);
    };
    await check('right answers come back the next day, then three days later, then seven days later', async () => {
      assert.equal(await homeOn(0), false, 'Nothing is due on the day it was learned');
      await reviewAll(1);
      assert.equal(await homeOn(3), false);
      await reviewAll(4);
      assert.equal(await homeOn(10), false);
      await reviewAll(11);
      assert.ok(Object.values((await reviewOf(page)).quizzes[first.quiz].items).every(({ stage }) => stage === 4), 'Questions keep completion after the seven-day review');
      assert.equal(await homeOn(30), false);
      assert.equal((await progressOf(page)).quizzes[first.quiz], total, 'Reviews leave the all-correct mark alone');
    });
    await finish('retry and schedule', errors, outside);
  } finally {
    await context.close();
  }
}

async function runNextReview(browser, site, keys) {
  const { context, page, errors, outside } = await newPage(browser, site);
  const stack = async () => page.evaluate(() => JSON.parse(sessionStorage.getItem('cslearn:return') ?? '{"stack":[]}').stack.map(({ url }) => url));
  try {
    await open(page, site);
    const [today, yesterday] = [await dayIn(page), await dayIn(page, -1)];
    await seed(page, { review: plan({
      [first.quiz]: { page: first.page, items: { [keys[first.quiz][1]]: { stage: 1, due: yesterday } } },
      [second.quiz]: { page: second.page, items: { [keys[second.quiz][0]]: { stage: 0, due: today } } },
    }) });
    await open(page, site);
    const entry = page.locator('[data-review-entry]');
    await check('a wrong answer is reviewed before older right ones', async () => {
      await entry.waitFor({ state: 'visible' });
      assert.match(await entry.innerText(), /今日の復習\s*2\s*問/);
      assert.ok((await entry.getAttribute('href')).endsWith(`/${second.page}/#review-${second.quiz}`));
    });
    await entry.click();
    await quizOf(page, second.quiz).locator('[data-review-banner]').waitFor({ state: 'visible' });
    const before = await stack();
    await check('going on to the next review keeps the return ticket as it was', async () => {
      await answer(quizOf(page, second.quiz), true);
      const next = quizOf(page, second.quiz).locator('[data-quiz-summary] [data-review-next]');
      assert.match(await next.innerText(), /次の復習へ（あと 1 問）/);
      assert.match(await next.getAttribute('class'), /learn-primary/, 'With nothing to retry, going on is the main action');
      await next.click();
      await page.waitForURL(`**/${first.page}/#review-${first.quiz}`);
      await quizOf(page, first.quiz).locator('[data-review-banner]').waitFor({ state: 'visible' });
      assert.deepEqual(await stack(), before);
      assert.ok(!(await stack()).some((url) => url.includes(second.page)));
    });
    const quiz = quizOf(page, first.quiz);
    await check('a miss offers to try again, and the last review says reviews are done', async () => {
      assert.match(await quiz.locator('[data-question-number]').innerText(), /復習\s*1\s*\/\s*1\s*問/);
      await answer(quiz, false);
      assert.equal(await quiz.locator('[data-retry-wrong]').isVisible(), true);
      assert.equal(await quiz.locator('[data-quiz-summary] [data-review-next]').isVisible(), false);
      assert.equal(await quiz.locator('[data-review-done]').isVisible(), false);
      await quiz.locator('[data-retry-wrong]').click();
      await answer(quiz, true);
      assert.equal(await quiz.locator('[data-review-done]').isVisible(), true);
      assert.match(await quiz.locator('[data-review-done]').innerText(), /今日の復習はこれでおしまいです/);
      assert.equal(await quiz.locator('[data-review-pause]').isVisible(), false, 'No pause prompt when nothing remains');
    });
    await check('reopening a finished review shows the normal quiz with a short note', async () => {
      await open(page, site);
      await open(page, site, first.page, `#review-${first.quiz}`);
      await quiz.locator('[data-review-banner]').waitFor({ state: 'visible' });
      assert.match(await quiz.locator('[data-review-text]').innerText(), /今日の復習はおしまいです/);
      assert.equal(await quiz.locator('[data-question-number]').innerText(), `1 / ${keys[first.quiz].length} 問`);
      await open(page, site);
      await page.locator('[data-progress-overview] [data-resume]').waitFor();
      assert.equal(await entry.isVisible(), false);
    });
    await finish('next review', errors, outside);
  } finally {
    await context.close();
  }
}

async function runOpenReviews(browser, site, keys) {
  const { context, page, errors, outside } = await newPage(browser, site);
  const quiz = quizOf(page, first.quiz);
  const [a, b] = keys[first.quiz];
  const total = keys[first.quiz].length;
  const review = (items) => plan({ [first.quiz]: { page: first.page, items } });
  const openDue = (target) => open(target, site, first.page, `#review-${first.quiz}`);
  try {
    await open(page, site);
    const noon = await noonToday(page);
    await context.clock.setFixedTime(noon);
    const today = await dayIn(page);
    const tomorrow = await dayIn(page, 1);
    await check('reset in another tab cancels an unfinished attempt, including its partial score', async () => {
      const settings = await context.newPage();
      await open(settings, site);
      await open(page, site, first.page);
      for (let i = 1; i < total; i++) await answer(quiz, true);
      assert.equal(await quiz.locator('[data-question-number]').innerText(), `${total} / ${total} 問`);
      settings.once('dialog', (dialog) => dialog.accept());
      await settings.locator('[data-reset-progress]').click();
      await quiz.locator('[data-quiz-status]').filter({ hasText: 'リセット' }).waitFor({ timeout: 4000 });
      assert.equal(await quiz.locator('[data-question-number]').innerText(), `1 / ${total} 問`);
      assert.equal(await quiz.locator('input:checked').count(), 0);
      await answer(quiz, true);
      assert.equal((await progressOf(page)).quizzes?.[first.quiz], undefined);
      assert.equal(await quiz.locator('[data-quiz-summary]').isVisible(), false);
      await settings.close();
    });
    await check('reset in this tab also clears the current answers and the resume location', async () => {
      page.once('dialog', (dialog) => dialog.accept());
      await page.locator('[data-reset-progress]').click();
      assert.equal(await quiz.locator('[data-question-number]').innerText(), `1 / ${total} 問`);
      assert.equal(await stored(page, 'cslearn:last'), null);
      assert.equal(await reviewOf(page), null);
    });
    await check('answering an old open review cannot bring back a finished schedule', async () => {
      await open(page, site);
      await seed(page, { review: review({ [a]: { stage: 3, due: today } }) });
      const other = await context.newPage();
      await openDue(page);
      await openDue(other);
      await answer(quiz, true);
      assert.equal((await reviewOf(page)).quizzes[first.quiz].items[a].stage, 4);
      await answer(quizOf(other, first.quiz), true);
      assert.equal((await reviewOf(page)).quizzes[first.quiz].items[a].stage, 4);
      await other.close();
    });
    await check('the same page offers a question that became due overnight', async () => {
      await open(page, site);
      await seed(page, { review: review({ [a]: { stage: 1, due: today }, [b]: { stage: 1, due: tomorrow } }) });
      await openDue(page);
      await context.clock.setFixedTime(noon + 86_400_000);
      await answer(quiz, true);
      const more = quiz.locator('[data-review-more]');
      assert.equal(await more.isVisible(), true);
      assert.equal(await quiz.locator('[data-review-done]').isVisible(), false);
      await more.click();
      assert.equal(await quiz.locator('fieldset:visible').getAttribute('data-question-key'), b);
      assert.equal(await quiz.locator('input:checked').count(), 0);
      await answer(quiz, true);
      assert.equal(await quiz.locator('[data-review-done]').isVisible(), true);
      assert.equal(await more.isVisible(), false);
    });
    await finish('open reviews', errors, outside);
  } finally {
    await context.close();
  }
}

async function runSavedData(browser, site, keys) {
  const { context, page, errors, outside } = await newPage(browser, site);
  const entry = page.locator('[data-review-entry]');
  const quiz = quizOf(page, first.quiz);
  const home = async () => {
    await open(page, site);
    await page.locator('[data-progress-overview] [data-resume]').waitFor();
  };
  try {
    await open(page, site);
    const today = await dayIn(page);
    await seed(page, { review: '{broken' });
    await home();
    await check('broken saved data shows no entry and is replaced by the next answer', async () => {
      assert.equal(await entry.isVisible(), false);
      await open(page, site, first.page);
      await answer(quiz, false);
      assert.deepEqual((await reviewOf(page)).quizzes[first.quiz].items, { [keys[first.quiz][0]]: { stage: 0, due: today } });
    });
    const legacy = JSON.stringify({ modules: { [first.page]: true }, exercises: { old: true }, quizzes: { [first.quiz]: keys[first.quiz].length } });
    await seed(page, { progress: legacy });
    await home();
    await check('older progress without a schedule stays exactly as it was', async () => {
      assert.equal(await entry.isVisible(), false);
      await open(page, site, first.page);
      await quiz.locator('[data-quiz-complete]').waitFor({ state: 'visible' });
      await answer(quiz, false);
      assert.equal(await stored(page, progressKey), legacy);
    });
    await seed(page, { review: plan({
      [first.quiz]: { page: '//evil.example/x', items: { [keys[first.quiz][0]]: { stage: 0, due: today } } },
      'removed-quiz': { page: 'about', items: { qabc: { stage: 0, due: today } } },
    }) });
    await home();
    await check('links come from the site’s own list, and removed quizzes are forgotten', async () => {
      await entry.waitFor({ state: 'visible' });
      assert.match(await entry.innerText(), /今日の復習\s*1\s*問/);
      assert.equal(new URL(await entry.evaluate((element) => element.href)).href,
        `${site.url}${first.page}/#review-${first.quiz}`);
      const saved = await reviewOf(page);
      assert.deepEqual(Object.keys(saved.quizzes), [first.quiz]);
      assert.equal(saved.quizzes[first.quiz].page, first.page);
    });
    await seed(page, { review: plan({ [first.quiz]: { page: first.page, items: {
      qzzzzzz: { stage: 0, due: today }, [keys[first.quiz][1]]: { stage: 0, due: today },
    } } }) });
    await open(page, site, first.page);
    await check('an edited quiz forgets questions it no longer has', async () => {
      await page.waitForFunction((key) => !localStorage.getItem(key)?.includes('qzzzzzz'), reviewKey);
      assert.deepEqual(Object.keys((await reviewOf(page)).quizzes[first.quiz].items), [keys[first.quiz][1]]);
    });

    await seed(page);
    await home();
    const other = await context.newPage();
    await check('an answer in another tab updates the home count without reloading', async () => {
      assert.equal(await entry.isVisible(), false);
      await open(other, site, first.page);
      await answer(quizOf(other, first.quiz), false);
      await entry.waitFor({ state: 'visible' });
      assert.match(await entry.innerText(), /今日の復習\s*1\s*問/);
      await other.close();
    });
    await check('resetting progress clears the schedule too', async () => {
      page.once('dialog', (dialog) => dialog.accept());
      await page.locator('[data-reset-progress]').click();
      await entry.waitFor({ state: 'hidden' });
      assert.equal(await stored(page, reviewKey), null);
    });
    await finish('saved data', errors, outside);
  } finally {
    await context.close();
  }

  const blocked = await newPage(browser, site);
  await blocked.context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  try {
    await check('without storage the quiz and retry still work and say nothing was saved', async () => {
      await open(blocked.page, site, first.page);
      const quiz = quizOf(blocked.page, first.quiz);
      for (const correct of [false, ...Array(keys[first.quiz].length - 1).fill(true)]) await answer(quiz, correct);
      assert.match(await quiz.locator('[data-quiz-score]').innerText(), /保存できませんでした/);
      await quiz.locator('[data-retry-wrong]').click();
      await answer(quiz, true);
      assert.match(await quiz.locator('[data-quiz-score]').innerText(), /解き直し:\s*1\s*\/\s*1\s*問正解/);
      await open(blocked.page, site);
      assert.equal(await blocked.page.locator('[data-review-entry]').isVisible(), false);
      // Starlight's own theme script reports the blocked storage; nothing else may fail.
      assert.deepEqual(blocked.errors.filter((message) => !message.includes('Storage unavailable')), []);
      assert.deepEqual(blocked.outside, []);
    });
  } finally {
    await blocked.context.close();
  }
}


async function runContinuation(browser, site, keys) {
  const { context, page, errors, outside } = await newPage(browser, site);
  const quiz = quizOf(page, first.quiz);
  const [a, b] = keys[first.quiz];
  try {
    await open(page, site);
    const noon = await noonToday(page);
    await context.clock.setFixedTime(noon);
    const today = await dayIn(page);
    const tomorrow = await dayIn(page, 1);
    await check('finished review stays finished after retry and an ordinary open tab answer', async () => {
      await seed(page, { review: plan({ [first.quiz]: { page: first.page, items: { [a]: { stage: 3, due: today } } } }) });
      const other = await context.newPage();
      await open(other, site, first.page);
      await open(page, site, first.page, '#review-' + first.quiz);
      await answer(quiz, true);
      await quiz.locator('[data-retry-quiz]').click();
      await answer(quiz, true);
      assert.equal((await reviewOf(page)).quizzes[first.quiz].items[a].stage, 4);
      await answer(quizOf(other, first.quiz), true);
      assert.equal((await reviewOf(page)).quizzes[first.quiz].items[a].stage, 4);
      await other.close();
      await open(page, site, first.page);
      await answer(quiz, false);
      assert.deepEqual((await reviewOf(page)).quizzes[first.quiz].items[a], { stage: 0, due: today });
    });
    await check('a reopened finished hash offers same-page and other-page reviews after midnight without taking focus', async () => {
      // Start a new visit. Changing only the fragment would preserve the previous attempt.
      await open(page, site);
      await seed(page, { review: plan({
        [first.quiz]: { page: first.page, items: { [a]: { stage: 1, due: tomorrow } } },
        [second.quiz]: { page: second.page, items: { [keys[second.quiz][0]]: { stage: 1, due: tomorrow } } },
      }) });
      await open(page, site, first.page, '#review-' + first.quiz);
      await quiz.locator('input').first().focus();
      await context.clock.setFixedTime(noon + 86_400_000);
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      const start = quiz.locator('[data-review-start]');
      await start.waitFor({ state: 'visible', timeout: 3000 });
      assert.equal(await quiz.locator('input').first().evaluate(el => el === document.activeElement), true);
      assert.equal(await quiz.locator('[data-review-banner] [data-review-next]').isVisible(), true);
      await start.click();
      await bigTargets(quiz.locator('button, a, .quiz-choice'), 'overnight review');
      assert.match(await quiz.locator('[data-question-number]').innerText(), /復習.*1 \/ 1/);
      await answer(quiz, true);
      assert.match(await quiz.locator('[data-review-pause]').innerText(), /この組.*1.*残り.*1/);
      const saved = await stored(page, reviewKey);
      await quiz.locator('[data-review-finish]').click();
      assert.equal(await stored(page, reviewKey), saved, 'Stopping never postpones a question');
      await quiz.locator('[data-review-resume]').click();
      await quiz.locator('[data-quiz-summary] [data-review-next]').click();
      await page.waitForURL('**/' + second.page + '/#review-' + second.quiz);
      assert.equal(await quizOf(page, second.quiz).locator('[data-review-group]').isVisible(), false, 'One remaining group needs no extra guide');
      await answer(quizOf(page, second.quiz), true);
    });
    await check('an interrupted group can be reopened with its unanswered questions', async () => {
      const day = await dayIn(page);
      await seed(page, { review: plan({ [first.quiz]: { page: first.page, items: {
        [a]: { stage: 0, due: day }, [b]: { stage: 0, due: day },
      } } }) });
      await open(page, site, first.page, '#review-' + first.quiz);
      await answer(quiz, true);
      await page.reload({ waitUntil: 'networkidle' });
      assert.equal(await quiz.locator('fieldset:visible').getAttribute('data-question-key'), b);
      assert.match(await quiz.locator('[data-question-number]').innerText(), /復習.*1 \/ 1/);
    });
    await finish('continuation', errors, outside);
  } finally { await context.close(); }
}

// A code editor above the review used to resize after the jump. On mobile WebKit
// the page then moved on pointer-down and the first tap landed between choices.
async function runTouchReview(browser, site) {
  const { context, page, errors, outside } = await newPage(browser, site, {
    viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce',
  });
  try {
    await check(`${browser.browserType().name()} first tap selects the answer after jumping to a review`, async () => {
      await open(page, site, first.page);
      const quiz = quizOf(page, first.quiz);
      await answer(quiz, false);
      await open(page, site);
      await page.locator('[data-review-entry]').tap();
      await page.waitForURL(`**/${first.page}/#review-${first.quiz}`, { waitUntil: 'networkidle' });
      const question = quiz.locator('fieldset:not([hidden])');
      const right = Number(await question.getAttribute('data-answer'));
      const choice = question.locator('label.quiz-choice').nth(right);
      await choice.tap();
      assert.ok(await choice.locator('input').isChecked(), 'One tap must select the visible choice');
      await quiz.locator('[data-answer-quiz]').tap();
      await quiz.locator('[data-next-quiz]').tap();
      assert.match(await quiz.locator('[data-quiz-score]').innerText(), /1\s*\/\s*1\s*問正解/);
      assert.deepEqual(errors, []);
      assert.deepEqual(outside, []);
    });
  } finally {
    await context.close();
  }
}

async function main() {
  await access(path.join(buildRoot, 'index.html'));
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const site = await startStaticServer({ root: buildRoot });
  const browser = await chromium.launch({ headless: true });
  try {
    await runTouchReview(browser, site);
    if (process.argv.includes('--webkit')) {
      const safari = await webkit.launch({ headless: true });
      try { await runTouchReview(safari, site); } finally { await safari.close(); }
    }
    const keys = await questionKeys(browser, site);
    for (const width of [375, 768, 1280]) {
      for (const theme of ['dark', 'light']) await runLayout(browser, site, keys, width, theme);
    }
    await runRetryAndSchedule(browser, site, keys);
    await runNextReview(browser, site, keys);
    await runOpenReviews(browser, site, keys);
    await runSavedData(browser, site, keys);
    await runContinuation(browser, site, keys);
    console.log(`\n結果 ${passed} 成功 / 0 失敗 / スクリーンショット ${imageCount} 枚`);
    if (screenshots) console.log(`保存先 ${screenshots}`);
  } finally {
    await browser.close();
    await site.close();
  }
}

main().catch((error) => {
  console.error(`復習の検証に失敗しました (${passed} 成功後)。`, error);
  process.exitCode = 1;
});
