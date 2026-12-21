import assert from 'node:assert/strict';
import { access, mkdir, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { getKnowledgeMap } from '../src/data/knowledge-map.mjs';
import { startStaticServer } from './static-server.mjs';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { tierFamily, tierPages } from '../src/lib/tier-model.mjs';
import { loadEntries } from './check-tiers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const screenshots = process.env.PROGRESS_SCREENSHOTS_DIR;
const firstLesson = 'get-started/01-what-is-csharp';
const secondLesson = 'get-started/02-setup';
const currentLesson = 'get-started/05-strings';
const checkpointLesson = 'get-started/07-type-conversion';
const firstUnity = 'unity/basics/01-game-objects-and-scripts';
const firstProblem = 'course/week0/umbrella-tag';
const secondProblem = 'course/week0/notice-marks';
const seed = {
  modules: { [firstLesson]: true, 'get-started/04-variables-and-types': true,
    'course/week0': true, [firstUnity]: true },
  exercises: { legacyExercise: true },
  quizzes: { legacyQuiz: 2 },
  problems: { 'course-w0-umbrella-tag': true },
};
// The course pages, read from the content files rather than from the rendered page.
const tierIds = (() => {
  const columns = buildProgressColumns(loadEntries(root), ({ id }) => id);
  return new Map(tiers.map((tier) => [tier.slug, tierPages(tier, columns).map(({ id }) => id)]));
})();
// The home page shows a card for each C# course, never a Unity one.
const homeTiers = tiers.filter((tier) => tierFamily(tier) === 'csharp');
let passed = 0;
let imageCount = 0;

/** Each home card shows "n / m 回済" and a bar with the same numbers, and opens its entrance. */
async function checkTierCards(page, description, done) {
  const cards = page.locator('[data-tier-cards] [data-tier-card]');
  assert.deepEqual(await cards.evaluateAll((elements) => elements.map((element) => element.dataset.tierCard)),
    homeTiers.map(({ slug }) => slug));
  for (const tier of homeTiers) {
    const total = tierIds.get(tier.slug).length;
    const count = done(tier.slug);
    const card = page.locator(`[data-tier-card="${tier.slug}"]`);
    assert.equal(await card.locator('[data-tier-card-count]').innerText(), `${count} / ${total} 回済`, `${description} ${tier.slug}`);
    assert.deepEqual(await card.locator('progress').evaluate((bar) => [bar.value, bar.max]), [count, total]);
    const link = card.locator('a.path-link');
    assert.ok((await link.getAttribute('href')).endsWith(`/${tier.slug}/`));
    const box = await link.boundingBox();
    assert.ok(box.height >= 48 && box.width >= 48, `${tier.slug} card link ${box.width} x ${box.height}`);
  }
}

async function check(name, run) {
  await run();
  passed++;
  console.log(`成功 ${name}`);
}

async function screenshot(page, name, locator) {
  if (!screenshots) return;
  const options = { path: path.join(screenshots, `${name}.png`), animations: 'disabled' };
  if (locator) await locator.screenshot({ ...options,
    style: 'header.header, mobile-starlight-toc, .sl-menu-button { visibility: hidden !important; }' });
  else await page.screenshot({ ...options, fullPage: false });
  imageCount++;
}

async function noOverflow(page, description, selector = 'html') {
  const dimensions = await page.locator(selector).evaluate((element) => ({
    scroll: element.scrollWidth, client: element.clientWidth,
  }));
  assert.ok(dimensions.scroll <= dimensions.client + 1,
    `${description}: horizontal overflow ${dimensions.scroll} > ${dimensions.client}`);
}

async function countsFromContent(directory = path.join(root, 'src/content/docs')) {
  const counts = { path: 0, course: 0, unity: 0 };
  async function visit(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) await visit(file);
      else if (entry.name.endsWith('.mdx')) {
        const text = await readFile(file, 'utf8');
        const frontmatter = text.split(/^---\s*$/m)[1] ?? '';
        if (!/^(module|problem):/m.test(frontmatter) || /^draft:\s*true/m.test(frontmatter)) continue;
        const id = path.relative(directory, file).replaceAll(path.sep, '/');
        counts[id.startsWith('course/') ? 'course' : id.startsWith('unity/') ? 'unity' : 'path']++;
      }
    }
  }
  await visit(directory);
  return counts;
}

async function runViewport(browser, site, counts, width, theme, state) {
  const prefix = `${state}-${width}-${theme}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const goto = async (id = '') => {
    const response = await page.goto(site.url + (id ? `${id}/` : ''), { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200);
    assert.ok((await page.locator('h1').innerText()).trim());
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
    assert.equal(await page.locator('astro-error-overlay, vite-error-overlay').count(), 0);
    await noOverflow(page, `${prefix}/${id}`);
  };
  try {
    await goto();
    await page.evaluate(({ theme, progress }) => {
      localStorage.clear();
      localStorage.setItem('starlight-theme', theme);
      if (progress) localStorage.setItem('cslearn:v1', JSON.stringify(progress));
    }, { theme, progress: state === 'seeded' ? seed : null });
    await goto();
    await check(`${prefix} home shows three column totals`, async () => {
      const overview = page.locator('[data-progress-overview]').first();
      await overview.waitFor({ state: 'visible' });
      const bars = overview.locator('progress');
      assert.equal(await bars.count(), 3);
      assert.deepEqual(await bars.evaluateAll((elements) => elements.map((bar) => bar.max)),
        [counts.path, counts.course, counts.unity]);
      assert.deepEqual(await bars.evaluateAll((elements) => elements.map((bar) => bar.value)),
        state === 'seeded' ? [2, 2, 1] : [0, 0, 0]);
      assert.match(await overview.innerText(), /あなたの進み具合/);
      assert.deepEqual(await overview.locator('[data-progress-column] > p').evaluateAll((items) =>
        items.map((item) => item.firstChild.textContent.trim())), ['学習パス', '入門コース', 'Unity']);
      await overview.scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-home`);
    });
    await check(`${prefix} home course cards count the lessons the record marks done`, async () => {
      await checkTierCards(page, prefix, (slug) => state === 'seeded'
        ? tierIds.get(slug).filter((id) => seed.modules[id] === true).length : 0);
      assert.ok(await page.locator('[data-tier-cards]').evaluate((cards) =>
        cards.compareDocumentPosition(document.querySelector('[data-path-map]')) & Node.DOCUMENT_POSITION_FOLLOWING),
      'the course cards come before the learning paths');
      await noOverflow(page, `${prefix} course cards`, '[data-tier-cards]');
      await page.locator('[data-tier-cards]').scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-home-tiers`);
    });
    await check(`${prefix} resume uses the first incomplete lesson when there is no last page`, async () => {
      assert.match(await page.locator('[data-resume]').innerText(), state === 'seeded' ? /続きから/ : /はじめての C# から始める/);
      const expected = state === 'seeded' ? secondLesson : firstLesson;
      assert.ok((await page.locator('[data-resume]').getAttribute('href')).endsWith(`${expected}/`));
    });

    for (const tier of tiers) {
      await goto(tier.slug);
      await check(`${prefix} ${tier.slug} entrance shows the bar, the next lesson and the step map`, async () => {
        const ids = tierIds.get(tier.slug);
        const done = state === 'seeded' ? ids.filter((id) => seed.modules[id] === true).length : 0;
        const status = page.locator('[data-tier-status]');
        await status.waitFor({ state: 'visible' });
        assert.match(await status.locator('[data-tier-count]').innerText(), new RegExp(`^${done} / ${ids.length} 回済$`));
        assert.deepEqual(await status.locator('progress').evaluate((bar) => [bar.value, bar.max]), [done, ids.length]);
        assert.equal(await status.locator('[data-tier-complete]').isVisible(), false);
        const next = ids.find((id) => seed.modules[id] !== true || state === 'empty');
        const link = status.locator('[data-tier-next]');
        assert.ok((await link.getAttribute('href')).endsWith(`/${next}/`), `${tier.slug} resume ${await link.getAttribute('href')}`);
        assert.match(await link.innerText(), done ? /^続きから: / : /^ここから: /);
        const box = await link.boundingBox();
        assert.ok(box.height >= 48 && box.width >= 48, `resume target ${box.width} x ${box.height}`);
        const cards = page.locator('[data-lesson-map] [data-map-lesson]');
        assert.equal(await cards.count(), tier.steps.length);
        const members = await cards.evaluateAll((elements) => elements.map((element) => JSON.parse(element.dataset.mapMembers)));
        assert.deepEqual(members.flat(), ids);
        const first = cards.first();
        assert.match(await first.locator('[data-map-progress]').innerText(),
          new RegExp(`^${members[0].filter((id) => done && seed.modules[id] === true).length} / ${members[0].length} 回済$`));
        assert.equal(await first.locator('[data-lesson-status]').innerText(), done ? '次はここ' : 'ここから');
        assert.equal(await first.locator('a').getAttribute('aria-current'), 'step');
        assert.equal(await page.locator('[data-concept-diagram]').count(), 1);
        await noOverflow(page, `${prefix} ${tier.slug} status`, '[data-tier-status]');
        await noOverflow(page, `${prefix} ${tier.slug} map`, '[data-lesson-map]');
        if (tier.slug === 'associate') await screenshot(page, `${prefix}-tier`);
      });
    }

    await goto(currentLesson);
    await check(`${prefix} page progress appears above the 30-second summary`, async () => {
      const progress = page.locator('[data-page-progress]');
      await progress.waitFor({ state: 'visible' });
      assert.match(await progress.innerText(), /はじめての C#\s*5\s*\/\s*7\s*ページ目/);
      assert.match(await progress.innerText(), /全体\s*\d+%/);
      assert.ok(await progress.evaluate((element) => {
        const summary = document.querySelector('.tldr');
        return !!summary && !!(element.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING);
      }));
      assert.equal(await page.locator('dialog[data-map-dialog] [data-knowledge-map]').count(), 0);
      await screenshot(page, `${prefix}-page`);
    });
    await check(`${prefix} sidebar marks completed pages accessibly`, async () => {
      if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
      const link = page.locator(`#starlight__sidebar a[href$="/${firstLesson}/"]`).first();
      const marker = link.locator('[data-sidebar-complete]');
      if (state === 'seeded') {
        assert.match(await marker.innerText(), /✓/);
        assert.match(await marker.getAttribute('aria-label') ?? await marker.innerText(), /完了/);
      } else {
        assert.equal(await marker.filter({ visible: true }).count(), 0);
      }
      await link.scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-sidebar`);
      if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
    });
    await check(`${prefix} map opens lazily and exposes current and saved states`, async () => {
      const button = page.locator('[data-map-open]').first();
      await button.click();
      const dialog = page.locator('dialog[data-map-dialog]');
      await dialog.waitFor({ state: 'visible' });
      await dialog.locator('[data-knowledge-map]').waitFor();
      assert.match(await dialog.innerText(), /📍\s*いまここ/);
      assert.match(await dialog.innerText(), /まだ/);
      assert.match(await dialog.innerText(), /この先の世界/);
      if (state === 'seeded') {
        assert.match(await dialog.innerText(), /✓\s*終わった/);
        assert.match(await dialog.innerText(), /◐\s*途中/);
      }
      await noOverflow(page, `${prefix} dialog`, 'dialog[data-map-dialog]');
      await noOverflow(page, `${prefix} dialog body`, '.map-dialog-body');
      if (width >= 840) {
        const regions = await dialog.locator('[data-map-region]').evaluateAll((elements) =>
          elements.slice(0, 2).map((element) => ({ x: element.getBoundingClientRect().x, y: element.getBoundingClientRect().y })));
        assert.ok(regions.length === 2 && regions[1].x > regions[0].x && Math.abs(regions[1].y - regions[0].y) <= 1,
          'Wide dialog should arrange regions in columns');
      }
      const targets = await dialog.locator('[data-knowledge-map] a').evaluateAll((elements) =>
        elements.filter((element) => element.getClientRects().length).map((element) => {
          const box = element.getBoundingClientRect();
          return { text: element.textContent, width: box.width, height: box.height };
        }));
      assert.ok(targets.length > 0);
      for (const target of targets) assert.ok(target.width >= 48 && target.height >= 48,
        `Small map target ${target.text}: ${target.width} x ${target.height}`);
      await screenshot(page, `${prefix}-dialog`);
    });
    await check(`${prefix} Escape closes the map and restores focus`, async () => {
      await page.keyboard.press('Escape');
      await page.locator('dialog[data-map-dialog]').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('[data-map-open]').first().evaluate((element) => element === document.activeElement), true);
    });

    await goto(checkpointLesson);
    await check(`${prefix} checkpoint follows the summary and precedes references`, async () => {
      const checkpoint = page.locator('[data-checkpoint]');
      await checkpoint.waitFor();
      assert.match(await checkpoint.innerText(), /🧠\s*ここまでの整理/);
      assert.equal(await checkpoint.locator('[data-knowledge-map]').count(), 1);
      assert.ok(await checkpoint.evaluate((element) => {
        const summary = document.querySelector('.learn-summary');
        const references = [...document.querySelectorAll('h2')].find((heading) => heading.textContent?.includes('公式ドキュメント'));
        return !!summary && !!(summary.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
          && (!references || !!(element.compareDocumentPosition(references) & Node.DOCUMENT_POSITION_FOLLOWING));
      }));
      await checkpoint.scrollIntoViewIfNeeded();
      await noOverflow(page, `${prefix} checkpoint`);
      await screenshot(page, `${prefix}-checkpoint`, checkpoint);
    });

    await goto('course/week0');
    await check(`${prefix} course lecture checkpoint precedes this week's problems`, async () => {
      assert.match(await page.locator('[data-page-progress]').innerText(), /C# 入門コース\s*1\s*\/\s*10\s*ページ目/);
      await screenshot(page, `${prefix}-course-lecture`);
      assert.ok(await page.locator('[data-checkpoint]').evaluate((element) => {
        const problems = [...document.querySelectorAll('h2')].find((heading) => heading.textContent?.includes('今週の課題'));
        return !!problems && !!(element.compareDocumentPosition(problems) & Node.DOCUMENT_POSITION_FOLLOWING);
      }));
    });
    await goto(firstProblem);
    await check(`${prefix} course problem uses its week position and saved problem id`, async () => {
      assert.match(await page.locator('[data-page-progress]').innerText(), /第\s*0\s*週の課題\s*1\s*\/\s*4/);
      const marker = page.locator(`#starlight__sidebar a[href$="/${firstProblem}/"] [data-sidebar-complete]`).first();
      if (state === 'seeded') assert.match(await marker.textContent() ?? '', /✓/);
      else assert.equal(await marker.filter({ visible: true }).count(), 0);
      await screenshot(page, `${prefix}-course-problem`);
    });
    await goto();
    await check(`${prefix} resume chooses the first incomplete page in the last column`, async () => {
      const expected = state === 'seeded' ? secondProblem : 'course/week0';
      assert.match(await page.locator('[data-resume]').innerText(), /続きから/);
      assert.ok((await page.locator('[data-resume]').getAttribute('href')).endsWith(`/${expected}/`));
    });

    await goto(firstUnity);
    await check(`${prefix} Unity pages show their column progress and a checkpoint`, async () => {
      assert.match(await page.locator('[data-page-progress]').innerText(), /Unity/);
      assert.equal(await page.locator('[data-checkpoint]').count(), 1);
      await screenshot(page, `${prefix}-unity`);
    });
    await check(`${prefix} map opens scrolled to the current Unity region`, async () => {
      await page.locator('[data-map-open]').first().click();
      const current = page.locator('dialog[data-map-dialog] [data-map-region][data-current]').first();
      await current.waitFor({ state: 'visible' });
      assert.match(await current.innerText(), /Unity/);
      const box = await current.boundingBox();
      const dialogBox = await page.locator('dialog[data-map-dialog]').boundingBox();
      assert.ok(box && dialogBox && box.y < dialogBox.y + dialogBox.height && box.y + box.height > dialogBox.y,
        'The current region is outside the visible dialog');
      await noOverflow(page, `${prefix} Unity dialog`, 'dialog[data-map-dialog]');
      await noOverflow(page, `${prefix} Unity dialog body`, '.map-dialog-body');
      await page.keyboard.press('Escape');
    });
    await goto('get-started');
    await check(`${prefix} path overviews are excluded from page progress`, async () => {
      assert.equal(await page.locator('[data-page-progress]').count(), 0);
    });

    await goto('map');
    await check(`${prefix} map page includes all regions and three progress columns`, async () => {
      assert.equal(await page.locator('[data-progress-overview] progress').count(), 3);
      assert.equal(await page.locator('[data-knowledge-map]').count(), 1);
      const regions = await page.locator('[data-knowledge-map] [data-map-region]')
        .evaluateAll((elements) => elements.map((element) => element.dataset.mapRegion));
      assert.deepEqual(regions, getKnowledgeMap().map(({ id }) => id));
      assert.ok(await page.locator('[data-knowledge-map]').evaluate((element) =>
        element.matches('ol, ul') || !!element.querySelector('ol, ul')));
      const mapLink = page.locator('#starlight__sidebar a[href$="/map/"]').first();
      assert.ok(await mapLink.evaluate((element) => {
        const about = document.querySelector('#starlight__sidebar a[href$="/about/"]');
        return !!about && !!(element.compareDocumentPosition(about) & Node.DOCUMENT_POSITION_FOLLOWING);
      }));
      await page.locator('[data-knowledge-map]').scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-map`, page.locator('[data-knowledge-map]'));
    });
    await check(`${prefix} rendered pages report no browser errors`, async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }
}

async function runStorageChecks(browser, site) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto(site.url);
    await page.evaluate((firstLesson) => {
      localStorage.clear();
      localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { [firstLesson]: true },
        exercises: { oldExercise: true }, quizzes: { oldQuiz: 1 } }));
    }, firstLesson);
    await page.reload({ waitUntil: 'networkidle' });
    await check('legacy progress without problems renders all columns', async () => {
      assert.deepEqual(await page.locator('[data-progress-overview] progress').evaluateAll((bars) => bars.map((bar) => bar.value)), [1, 0, 0]);
    });
    await check('progress events refresh the overview without navigation', async () => {
      await page.evaluate(() => {
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { 'course/week0': true } }));
        window.dispatchEvent(new Event('cslearn:progress'));
      });
      await page.waitForFunction(() => [...document.querySelectorAll('[data-progress-overview] progress')]
        .map((bar) => bar.value).join() === '0,1,0');
    });
    await page.goto(`${site.url}${currentLesson}/`, { waitUntil: 'networkidle' });
    await page.locator('[data-map-open]').first().click();
    await check('progress events refresh an already open map and sidebar', async () => {
      await page.evaluate(({ firstLesson }) => {
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { [firstLesson]: true } }));
        window.dispatchEvent(new Event('cslearn:progress'));
      }, { firstLesson });
      await page.waitForFunction(() => document.querySelector('dialog[data-map-dialog]')?.textContent?.includes('途中'));
      assert.match(await page.locator(`#starlight__sidebar a[href$="/${firstLesson}/"] [data-sidebar-complete]`).first().textContent() ?? '', /✓/);
    });
  } finally {
    await context.close();
  }

  for (const width of [375, 1280]) {
    const tierContext = await browser.newContext({ viewport: { width, height: 900 } });
    const tierPage = await tierContext.newPage();
    try {
      await tierPage.goto(site.url, { waitUntil: 'networkidle' });
      await check(`${width} completing a lesson moves the count on the home course card`, async () => {
        await checkTierCards(tierPage, `${width} before`, () => 0);
        const ids = tierIds.get('expert');
        await tierPage.evaluate((list) => {
          localStorage.setItem('cslearn:v1', JSON.stringify({ modules: Object.fromEntries(list.map((id) => [id, true])) }));
          window.dispatchEvent(new Event('cslearn:progress'));
        }, ids.slice(0, 2));
        await tierPage.waitForFunction(() =>
          document.querySelector('[data-tier-card="expert"] [data-tier-card-count]')?.textContent?.startsWith('2 / '));
        await checkTierCards(tierPage, `${width} after`, (slug) => (slug === 'expert' ? 2 : 0));
        await tierPage.evaluate(() => localStorage.removeItem('cslearn:v1'));
      });
      await tierPage.goto(`${site.url}associate/`, { waitUntil: 'networkidle' });
      await check(`${width} completing a lesson moves the bar, the step marker and the resume link`, async () => {
        const ids = tierIds.get('associate');
        await tierPage.evaluate((id) => {
          localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { [id]: true } }));
          window.dispatchEvent(new Event('cslearn:progress'));
        }, ids[0]);
        await tierPage.waitForFunction((total) => document.querySelector('[data-tier-count]')?.textContent === `1 / ${total} 回済`, ids.length);
        assert.ok((await tierPage.locator('[data-tier-next]').getAttribute('href')).endsWith(`/${ids[1]}/`));
        assert.match(await tierPage.locator('[data-tier-next]').innerText(), /^続きから: /);
        assert.match(await tierPage.locator('[data-map-progress]').first().innerText(), /^1 \/ \d+ 回済$/);
      });
      await check(`${width} finishing every lesson shows completion and the next course`, async () => {
        for (const [slug, ids] of tierIds) {
          await tierPage.evaluate((list) => localStorage.setItem('cslearn:v1',
            JSON.stringify({ modules: Object.fromEntries(list.map((id) => [id, true])) })), ids);
          await tierPage.goto(`${site.url}${slug}/`, { waitUntil: 'networkidle' });
          const status = tierPage.locator('[data-tier-status]');
          const complete = status.locator('[data-tier-complete]');
          await complete.waitFor({ state: 'visible' });
          assert.match(await complete.innerText(), /修了しました/);
          assert.equal(await status.locator('[data-tier-resume]').isVisible(), false);
          assert.deepEqual(await status.locator('progress').evaluate((bar) => [bar.value, bar.max]), [ids.length, ids.length]);
          const index = tiers.findIndex((tier) => tier.slug === slug);
          const nextTier = tiers[index + 1];
          const href = await complete.locator('a').getAttribute('href');
          assert.ok(href.endsWith(nextTier ? `/${nextTier.slug}/` : '/map/'), `${slug} completion link ${href}`);
          if (nextTier) assert.match(await complete.locator('a').innerText(), new RegExp(nextTier.title));
          const statuses = await tierPage.locator('[data-lesson-map] [data-lesson-status]').allInnerTexts();
          assert.deepEqual(statuses, statuses.map(() => '済'));
          await noOverflow(tierPage, `${width} ${slug} complete`);
          await noOverflow(tierPage, `${width} ${slug} complete status`, '[data-tier-status]');
          await screenshot(tierPage, `complete-${width}-${slug}`, status);
        }
      });
    } finally {
      await tierContext.close();
    }
  }

  const crossContext = await browser.newContext({ viewport: { width: 375, height: 900 } });
  const openTab = await crossContext.newPage();
  const otherTab = await crossContext.newPage();
  try {
    const ids = tierIds.get('associate');
    const save = (tab, list) => tab.evaluate((modules) => localStorage.setItem('cslearn:v1',
      JSON.stringify({ modules: Object.fromEntries(modules.map((id) => [id, true])) })), list);
    await check('a step of borrowed lectures opens its first lecture not yet done', async () => {
      await openTab.goto(`${site.url}associate/`, { waitUntil: 'networkidle' });
      const step = await openTab.evaluate(() => Array.from(document.querySelectorAll('[data-map-lesson][data-map-members]'))
        .map((lesson) => ({ id: lesson.dataset.mapLesson, members: JSON.parse(lesson.dataset.mapMembers) }))
        .find(({ id, members }) => members.length > 1 && members[0] === id));
      assert.ok(step, 'associate has a step of borrowed lectures');
      await save(openTab, [step.members[0]]);
      await openTab.reload({ waitUntil: 'networkidle' });
      const card = openTab.locator(`[data-map-lesson="${step.id}"] a`).first();
      assert.ok((await card.getAttribute('href')).endsWith(`/${step.members[1]}/`));
      await card.click();
      await openTab.waitForURL((url) => url.pathname.endsWith(`/${step.members[1]}/`));
    });
    await check('another tab finishing or resetting the course keeps the focus and says it once', async () => {
      await save(openTab, ids.slice(0, -1));
      await openTab.goto(`${site.url}associate/`, { waitUntil: 'networkidle' });
      await otherTab.goto(`${site.url}${ids.at(-1)}/`, { waitUntil: 'networkidle' });
      const announce = openTab.locator('[data-tier-announce]');
      await openTab.locator('[data-tier-next]').focus();
      await save(otherTab, ids);
      await openTab.locator('[data-tier-complete]').waitFor({ state: 'visible' });
      assert.equal(await openTab.evaluate(() => document.activeElement?.closest('[data-tier-complete]') !== null), true);
      assert.equal(await announce.textContent(), '修了しました。');
      // Reopening a finished course says nothing, even when another tab opens a lesson and saves the last page.
      await openTab.reload({ waitUntil: 'networkidle' });
      await openTab.locator('[data-tier-complete] a').focus();
      await otherTab.goto(`${site.url}${ids[0]}/`, { waitUntil: 'networkidle' });
      await openTab.waitForTimeout(300);
      assert.equal(await announce.textContent(), '');
      await otherTab.evaluate(() => localStorage.removeItem('cslearn:v1'));
      await openTab.locator('[data-tier-resume]').waitFor({ state: 'visible' });
      assert.equal(await openTab.evaluate(() => document.activeElement?.matches('[data-tier-next]')), true);
      assert.equal(await announce.textContent(), '');
    });
  } finally {
    await crossContext.close();
  }

  const unavailable = await browser.newContext();
  await unavailable.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  const blockedPage = await unavailable.newPage();
  const errors = [];
  blockedPage.on('pageerror', (error) => errors.push({ message: error.message, stack: error.stack }));
  try {
    await check('unavailable storage keeps home progress and resume usable', async () => {
      await blockedPage.goto(site.url, { waitUntil: 'networkidle' });
      assert.equal(await blockedPage.locator('[data-progress-overview] progress').count(), 3);
      assert.match(await blockedPage.locator('[data-resume]').innerText(), /はじめての C# から始める/);
      await checkTierCards(blockedPage, 'unavailable storage', () => 0);
    });
    await check('unavailable storage keeps the course entrances usable', async () => {
      for (const [slug, ids] of tierIds) {
        await blockedPage.goto(`${site.url}${slug}/`, { waitUntil: 'networkidle' });
        assert.equal(await blockedPage.locator('[data-tier-count]').innerText(), `0 / ${ids.length} 回済`);
        assert.match(await blockedPage.locator('[data-tier-next]').innerText(), /^ここから: /);
        assert.ok((await blockedPage.locator('[data-tier-next]').getAttribute('href')).endsWith(`/${ids[0]}/`));
        assert.equal(await blockedPage.locator('[data-lesson-map] [data-lesson-status]').first().innerText(), 'ここから');
      }
    });
    await check('unavailable storage keeps page progress and map usable', async () => {
      await blockedPage.goto(`${site.url}${currentLesson}/`, { waitUntil: 'networkidle' });
      await blockedPage.locator('[data-map-open]').first().click();
      await blockedPage.locator('dialog[data-map-dialog] [data-knowledge-map]').waitFor({ state: 'visible' });
      await blockedPage.keyboard.press('Escape');
      const knownThemeErrors = errors.filter((error) => error.message === 'Storage unavailable');
      assert.deepEqual(errors.filter((error) => !knownThemeErrors.includes(error)), []);
      if (knownThemeErrors.length) console.log(`既存の Starlight テーマ処理 ${knownThemeErrors.length} 件が保存先の利用不可を報告`);
    });
  } finally {
    await unavailable.close();
  }
}

// CodeMirror ships its own colors, so check what the browser actually uses in each theme.
async function runEditorColorChecks(browser, site) {
  for (const theme of ['dark', 'light']) {
    const context = await browser.newContext({ viewport: { width: 375, height: 900 }, colorScheme: theme });
    try {
      const page = await context.newPage();
      await page.goto(`${site.url}get-started/03-hello-world/`, { waitUntil: 'networkidle' });
      const editor = page.locator('learn-code').first();
      await editor.scrollIntoViewIfNeeded();
      await editor.locator('.cm-content').click();
      await check(`${theme} editor caret, line numbers and focus ring stand out`, async () => {
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        const ratios = await editor.evaluate((element) => {
          const style = (selector) => getComputedStyle(element.querySelector(selector));
          const luminance = (color) => {
            const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((value) => {
              const channel = Number(value) / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const contrast = (first, second) => {
            const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
            return (high + 0.05) / (low + 0.05);
          };
          const background = style('.cm-editor').backgroundColor;
          const gutters = style('.cm-gutters');
          return {
            caret: contrast(style('.cm-content').caretColor, background),
            lineNumbers: contrast(gutters.color, gutters.backgroundColor),
            gutterEdge: contrast(gutters.backgroundColor, background),
            focusRing: contrast(style('.cm-editor').outlineColor, background),
          };
        });
        assert.ok(ratios.caret >= 4.5, `caret ${ratios.caret}`);
        assert.ok(ratios.lineNumbers >= 4.5, `line numbers ${ratios.lineNumbers}`);
        assert.ok(ratios.gutterEdge < 1.5, `line number background differs from the editor ${ratios.gutterEdge}`);
        assert.ok(ratios.focusRing >= 3, `focus ring ${ratios.focusRing}`);
        await screenshot(page, `editor-${theme}`, editor);
      });
      await check(`${theme} site accent wins over Starlight and editor lines have no extra gap`, async () => {
        assert.equal(await page.locator('html').evaluate((element) =>
          getComputedStyle(element).getPropertyValue('--sl-color-accent').trim()), theme === 'dark' ? '#9e85ff' : '#512bd4');
        const lines = await editor.locator('.cm-line').evaluateAll((elements) =>
          elements.slice(0, 2).map((element) => element.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
        assert.ok(Math.abs(lines[1].top - lines[0].bottom) < 1, `gap ${lines[1].top - lines[0].bottom}`);
      });
    } finally {
      await context.close();
    }
  }
}

async function main() {
  await access(path.join(root, 'dist/index.html'));
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const counts = await countsFromContent();
  const site = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [375, 1280]) {
      for (const theme of ['dark', 'light']) {
        for (const state of ['empty', 'seeded']) {
          await runViewport(browser, site, counts, width, theme, state);
        }
      }
    }
    await runStorageChecks(browser, site);
    await runEditorColorChecks(browser, site);
    console.log(`\n結果 ${passed} 成功 / 0 失敗 / スクリーンショット ${imageCount} 枚`);
    if (screenshots) console.log(`保存先 ${screenshots}`);
  } finally {
    await browser.close();
    await site.close();
  }
}

main().catch((error) => {
  console.error(`進捗検証に失敗しました (${passed} 成功後)。`, error);
  process.exitCode = 1;
});
