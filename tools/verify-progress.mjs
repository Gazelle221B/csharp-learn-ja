import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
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
// The home page shows a card for each C# course, never a Unity one. The Unity courses (optional)
// are a thin band of links under the cards (Issue #128).
const homeTiers = tiers.filter((tier) => tierFamily(tier) === 'csharp');
const unityTiers = tiers.filter((tier) => tierFamily(tier) === 'unity');
// The course pages and their minutes, read from the content files rather than from the rendered page.
const { tierIds, tierMinutes } = (() => {
  const entries = loadEntries(root);
  const columns = buildProgressColumns(entries, ({ id }) => id);
  const minutes = new Map(entries.map(({ id, data }) => [id, data.module?.minutes ?? 0]));
  const ids = new Map(tiers.map((tier) => [tier.slug, tierPages(tier, columns).map(({ id }) => id)]));
  return { tierIds: ids, tierMinutes: new Map([...ids].map(([slug, list]) =>
    [slug, list.reduce((sum, id) => sum + minutes.get(id), 0)])) };
})();
const sameFamilyNext = (slug) => {
  const index = tiers.findIndex((tier) => tier.slug === slug);
  return tiers.slice(index + 1).find((tier) => tierFamily(tier) === tierFamily(tiers[index]));
};
const bandNote = (slug, done) => done
  ? `${done} / ${tierIds.get(slug).length} 回`
  : `${tierIds.get(slug).length} 回・約 ${Math.round(tierMinutes.get(slug) / 60)} 時間`;
assert.equal(bandNote('unity-associate', 0), '30 回・約 41 時間');

/** The thin band of Unity courses: after the C# cards, three links, each with its size or how far the reader is. */
async function checkUnityBand(page, description, done) {
  const band = page.locator('[data-unity-tiers]');
  assert.match(await band.innerText(), /^Unity 版\(任意\)/);
  assert.doesNotMatch(await band.innerText(), /オプショナル|選択/);
  assert.deepEqual(await band.locator('[data-unity-tier]').evaluateAll((links) => links.map((link) => link.dataset.unityTier)),
    unityTiers.map(({ slug }) => slug));
  for (const { slug } of unityTiers) {
    const link = band.locator(`[data-unity-tier="${slug}"]`);
    assert.equal(await link.locator('[data-unity-tier-note]').innerText(), bandNote(slug, done(slug)), `${description} ${slug}`);
    assert.ok((await link.getAttribute('href')).endsWith(`/${slug}/`));
    const box = await link.boundingBox();
    assert.ok(box.height >= 48 && box.width >= 48, `${slug} band link ${box.width} x ${box.height}`);
  }
  assert.ok(await band.evaluate((element) => {
    const cards = document.querySelector('[data-tier-cards]');
    const paths = document.querySelector('[data-path-map]');
    return !!cards && !!paths && !!(cards.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
      && !!(element.compareDocumentPosition(paths) & Node.DOCUMENT_POSITION_FOLLOWING);
  }), 'the Unity band sits between the C# cards and the learning paths');
  await noOverflow(page, `${description} unity band`, '[data-unity-tiers]');
}

/** The sidebar group 「3つのコース」 lists the C# courses, then a small group of the Unity courses. */
async function checkSidebarGroup(page, description, current) {
  const group = page.locator('#starlight__sidebar details').filter({
    has: page.locator(':scope > summary', { hasText: 'Unity 版(任意)' }),
  });
  assert.equal(await group.count(), 1, `${description} Unity group`);
  assert.equal(await group.evaluate((element) => element.open), current !== undefined, `${description} Unity group open`);
  const parent = group.locator('xpath=ancestor::details[1]');
  assert.match(await parent.locator(':scope > summary').innerText(), /3つのコース/);
  const order = await parent.evaluate((element) => Array.from(element.querySelectorAll('a[href]'),
    (link) => new URL(link.href).pathname.split('/').filter(Boolean).at(-1)));
  assert.deepEqual(order, tiers.map(({ slug }) => slug), `${description} sidebar order`);
  if (current) {
    assert.equal(await group.locator(`a[href$="/${current}/"]`).getAttribute('aria-current'), 'page');
  }
}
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
  // Every match is checked: a page may show more than one diagram.
  const found = await page.locator(selector).evaluateAll((elements) => elements.map((element) => ({
    scroll: element.scrollWidth, client: element.clientWidth,
  })));
  assert.ok(found.length > 0, `${description}: no ${selector}`);
  for (const dimensions of found) {
    assert.ok(dimensions.scroll <= dimensions.client + 1,
      `${description}: horizontal overflow ${dimensions.scroll} > ${dimensions.client}`);
  }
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
    await check(`${prefix} home band shows the Unity courses (optional) apart from the C# cards`, async () => {
      // The seed finishes one Unity lesson: its course turns to "n / m 回", the others keep their size.
      await checkUnityBand(page, prefix, (slug) => state === 'seeded'
        ? tierIds.get(slug).filter((id) => seed.modules[id] === true).length : 0);
      if (state === 'seeded') assert.equal(await page.locator('[data-unity-tier="unity-associate"] [data-unity-tier-note]').innerText(), '1 / 30 回');
      await page.locator('[data-unity-tiers]').scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-home-unity-band`, page.locator('[data-unity-tiers]'));
    });
    await check(`${prefix} resume uses the first incomplete lesson when there is no last page`, async () => {
      assert.match(await page.locator('[data-resume]').innerText(), state === 'seeded' ? /続きから/ : /はじめての C# から始める/);
      const expected = state === 'seeded' ? secondLesson : firstLesson;
      assert.ok((await page.locator('[data-resume]').getAttribute('href')).endsWith(`${expected}/`));
    });

    for (const tier of tiers) {
      await goto(tier.slug);
      await check(`${prefix} ${tier.slug} entrance shows the bar, the next lesson and the step map`, async () => {
        const unity = tierFamily(tier) === 'unity';
        assert.equal(await page.locator('[data-tier-optional]').count(), unity ? 1 : 0);
        if (unity) {
          assert.equal(await page.locator('[data-tier-optional]').innerText(), '任意のコースです。C# の3コースの修了には数えません。');
          await checkSidebarGroup(page, `${prefix} ${tier.slug}`, tier.slug);
          // Each step is a whole series, shown like the series map: the work made at its end, no list of lessons.
          const cards = page.locator('[data-lesson-map] [data-map-lesson]');
          assert.equal(await cards.locator('img.lesson-preview').count(), tier.steps.length);
          assert.equal(await cards.locator('.lesson-topics').count(), 0);
          const titles = await cards.locator('.lesson-title').allInnerTexts();
          for (const title of titles) assert.doesNotMatch(title, /unity\/|シリーズ/, `${tier.slug} step title ${title}`);
          // Two columns, C# and Unity: one box for each of the six courses. The second diagram, in the notes,
          // shows where the C# the course uses is taught: two sources and the course.
          const diagrams = page.locator('[data-concept-diagram]');
          assert.equal(await diagrams.first().locator('.diagram-node').count(), tiers.length);
          assert.equal(await diagrams.nth(1).locator('.diagram-node').count(), 3);
          assert.doesNotMatch(await page.locator('main').innerText(), /オプショナル|選択のコース/);
        } else {
          // The home page has no sidebar, so the closed Unity group is checked on the C# entrances.
          await checkSidebarGroup(page, `${prefix} ${tier.slug}`);
        }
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
        assert.equal(await page.locator('[data-concept-diagram]').count(), tierFamily(tier) === 'unity' ? 2 : 1);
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

/** At 320px, the narrowest width the site supports, the new Unity parts fit and keep their 48px targets. */
async function runNarrowUnityChecks(browser, site) {
  for (const theme of ['dark', 'light']) {
    const context = await browser.newContext({ viewport: { width: 320, height: 900 }, colorScheme: theme });
    await context.addInitScript((value) => localStorage.setItem('starlight-theme', value), theme);
    const page = await context.newPage();
    try {
      await check(`320-${theme} the Unity band and the Unity entrances fit the narrowest screen`, async () => {
        await page.goto(site.url, { waitUntil: 'networkidle' });
        await noOverflow(page, `320-${theme} home`);
        await checkUnityBand(page, `320-${theme}`, () => 0);
        await screenshot(page, `320-${theme}-home-unity-band`, page.locator('[data-unity-tiers]'));
        for (const tier of unityTiers) {
          await page.goto(`${site.url}${tier.slug}/`, { waitUntil: 'networkidle' });
          await noOverflow(page, `320-${theme} ${tier.slug}`);
          for (const selector of ['[data-concept-diagram]', '[data-tier-status]', '[data-lesson-map]']) {
            await noOverflow(page, `320-${theme} ${tier.slug} ${selector}`, selector);
          }
          const box = await page.locator('[data-tier-next]').boundingBox();
          assert.ok(box.height >= 48 && box.width >= 48, `${tier.slug} resume ${box.width} x ${box.height}`);
          for (const link of await page.locator('[data-lesson-map] a.lesson-link').evaluateAll((items) =>
            items.map((item) => item.getBoundingClientRect().toJSON()))) {
            assert.ok(link.height >= 48 && link.width >= 48, `${tier.slug} step card ${link.width} x ${link.height}`);
          }
          if (tier === unityTiers[0]) await screenshot(page, `320-${theme}-unity-tier`);
        }
      });
    } finally {
      await context.close();
    }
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
          // A Unity course leads on to the next Unity course, never to a C# one.
          const nextTier = sameFamilyNext(slug);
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
      await check(`${width} finishing the C# courses and finishing the Unity courses do not touch each other`, async () => {
        const allOf = (family) => Object.fromEntries(tiers.filter((tier) => tierFamily(tier) === family)
          .flatMap(({ slug }) => tierIds.get(slug)).map((id) => [id, true]));
        for (const [finished, other] of [['csharp', unityTiers], ['unity', homeTiers]]) {
          await tierPage.evaluate((modules) => localStorage.setItem('cslearn:v1', JSON.stringify({ modules })), allOf(finished));
          for (const tier of other) {
            await tierPage.goto(`${site.url}${tier.slug}/`, { waitUntil: 'networkidle' });
            const status = tierPage.locator('[data-tier-status]');
            const ids = tierIds.get(tier.slug);
            assert.equal(await status.locator('[data-tier-count]').innerText(), `0 / ${ids.length} 回済`, `${finished} done → ${tier.slug}`);
            assert.equal(await status.locator('[data-tier-complete]').isVisible(), false);
            assert.match(await status.locator('[data-tier-next]').innerText(), /^ここから: /);
            assert.ok((await status.locator('[data-tier-next]').getAttribute('href')).endsWith(`/${ids[0]}/`));
          }
          await tierPage.goto(site.url, { waitUntil: 'networkidle' });
          const finishedCount = (slug) => (tierFamily(tiers.find((tier) => tier.slug === slug)) === finished ? tierIds.get(slug).length : 0);
          await checkTierCards(tierPage, `${width} ${finished} done`, finishedCount);
          await checkUnityBand(tierPage, `${width} ${finished} done`, finishedCount);
        }
        await tierPage.evaluate(() => localStorage.removeItem('cslearn:v1'));
      });
      await check(`${width} completing a Unity lesson moves only the Unity band, not the C# cards`, async () => {
        await tierPage.goto(site.url, { waitUntil: 'networkidle' });
        await checkUnityBand(tierPage, `${width} band before`, () => 0);
        const ids = tierIds.get('unity-expert');
        await tierPage.evaluate((list) => {
          localStorage.setItem('cslearn:v1', JSON.stringify({ modules: Object.fromEntries(list.map((id) => [id, true])) }));
          window.dispatchEvent(new Event('cslearn:progress'));
        }, ids.slice(0, 2));
        await tierPage.waitForFunction(() =>
          document.querySelector('[data-unity-tier="unity-expert"] [data-unity-tier-note]')?.textContent?.startsWith('2 / '));
        await checkUnityBand(tierPage, `${width} band after`, (slug) => (slug === 'unity-expert' ? 2 : 0));
        await checkTierCards(tierPage, `${width} band after`, () => 0);
        await tierPage.evaluate(() => localStorage.removeItem('cslearn:v1'));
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
    await check('another tab finishing and undoing a Unity lesson updates the band on the open top page', async () => {
      // Only the real `storage` event from the other tab moves the band: nothing here sends one by hand.
      const first = tierIds.get('unity-associate')[0];
      await openTab.goto(site.url, { waitUntil: 'networkidle' });
      await otherTab.goto(`${site.url}${first}/`, { waitUntil: 'networkidle' });
      const note = openTab.locator('[data-unity-tiers] [data-unity-tier="unity-associate"] [data-unity-tier-note]');
      assert.equal(await note.innerText(), bandNote('unity-associate', 0));
      await save(otherTab, [first]);
      await openTab.waitForFunction((element) => element.textContent.trim() === '1 / 30 回', await note.elementHandle());
      await checkUnityBand(openTab, 'another tab finished one', (slug) => (slug === 'unity-associate' ? 1 : 0));
      await otherTab.evaluate(() => localStorage.removeItem('cslearn:v1'));
      await openTab.waitForFunction((element) => element.textContent.trim() === '30 回・約 41 時間', await note.elementHandle());
      await checkUnityBand(openTab, 'another tab undid it', () => 0);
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
      await checkUnityBand(blockedPage, 'unavailable storage', () => 0);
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

// Runs in the page: contrast of each element's text against the first solid background behind it.
function textContrasts(elements) {
  const channels = (color) => color.match(/[\d.]+/g).map(Number);
  const luminance = (color) => {
    const [r, g, b] = channels(color).slice(0, 3).map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const background = (element) => {
    for (let node = element; node; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor;
      const alpha = channels(color)[3];
      if (alpha === undefined || alpha > 0.9) return color;
    }
    return 'rgb(255, 255, 255)';
  };
  return elements.filter((element) => element.getClientRects().length && element.textContent.trim()).map((element) => {
    const [low, high] = [luminance(getComputedStyle(element).color), luminance(background(element))].sort((a, b) => a - b);
    return { text: element.textContent.trim().slice(0, 30), ratio: (high + 0.05) / (low + 0.05) };
  });
}

const backupSeed = {
  'cslearn:v1': JSON.stringify(seed),
  'cslearn:exercise-mode:v1': JSON.stringify({ legacyExercise: 'alone' }),
  'cslearn:problem-code:course-w0-umbrella-tag': 'Console.WriteLine("書きかけ");',
  'cslearn:ai:key:v1': 'secret-key-never-in-file',
};
const brokenProgress = '{"modules":';

async function chooseFile(page, file) {
  // Let the page finish the step before (a cancel, a reset, a download) for two frames before the key
  // press. On Windows, an Enter that comes at once sometimes opens no file chooser, even before #128 PR 5.
  // Only that case is tried again (up to 3 times): the page must have asked for the chooser on the first
  // press. A button that ignores a press is a bug in the page, and fails here.
  const target = await page.evaluateHandle(() => document.activeElement);
  await page.evaluate(() => {
    window.__chooserAsked = 0;
    if (window.__chooserCounted) return;
    window.__chooserCounted = true;
    document.addEventListener('click', ({ target }) => {
      if (target instanceof HTMLInputElement && target.type === 'file') window.__chooserAsked += 1;
    }, true);
  });
  for (let attempt = 1; ; attempt += 1) {
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    let chooser;
    try {
      [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 8000 }), page.keyboard.press('Enter')]);
    } catch (error) {
      if (attempt === 3 || error.name !== 'TimeoutError') throw error;
      assert.equal(await page.evaluate(() => window.__chooserAsked), attempt, 'every press asks for the file chooser');
      assert.ok(await target.evaluate((element) => element === document.activeElement), 'focus stays on the button');
      console.log(`  (ファイルを選ぶ画面が開かなかったので、Enter を押し直します: ${attempt + 1} 回目)`);
      continue;
    }
    await chooser.setFiles(file);
    return;
  }
}

async function homeBars(page, site) {
  await page.goto(site.url, { waitUntil: 'networkidle' });
  const bars = page.locator('[data-progress-overview] progress');
  await bars.first().waitFor({ state: 'attached' });
  return bars.evaluateAll((elements) => elements.map((bar) => bar.value));
}

async function storageSnapshot(page) {
  return page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])));
}

// Save, reset, read back: the home counts return. Saving, choosing, reading and cancelling use the keyboard only.
async function runBackupChecks(browser, site) {
  // The browser removes its downloads when the context closes; later contexts read this copy.
  const downloads = await mkdtemp(path.join(tmpdir(), 'cslearn-backup-'));
  try {
    await runBackupFlow(browser, site, downloads);
    await runBackupEdgeChecks(browser, site);
  } finally {
    await rm(downloads, { recursive: true, force: true });
  }
}

async function runBackupFlow(browser, site, downloads) {
  let file;
  const context = await browser.newContext({ viewport: { width: 375, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('dialog', (dialog) => dialog.accept());
  const status = page.locator('[data-backup-status]');
  const preview = page.locator('[data-backup-preview]');
  const focused = (selector) => page.locator(selector).evaluate((element) => element === document.activeElement);
  const openAbout = async () => {
    await page.goto(`${site.url}about/`, { waitUntil: 'networkidle' });
    await page.locator('[data-progress-backup]').scrollIntoViewIfNeeded();
  };
  try {
    await page.goto(site.url);
    await page.evaluate((seedEntries) => {
      localStorage.clear();
      for (const [key, value] of Object.entries(seedEntries)) localStorage.setItem(key, value);
    }, backupSeed);
    await check('backup: seeded home counts', async () => assert.deepEqual(await homeBars(page, site), [2, 2, 1]));

    await page.goto(`${site.url}${currentLesson}/`, { waitUntil: 'networkidle' });
    await check('backup: every page footer links to the backup section', async () => {
      const link = page.locator('footer [data-backup-link]');
      assert.equal(await link.count(), 1);
      assert.equal(await link.innerText(), '記録を保存する・移す');
      await link.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/about\/#/);
      assert.equal(decodeURIComponent(new URL(page.url()).hash), '#記録を保存する移す');
      assert.equal(await page.locator('[id="記録を保存する移す"]').count(), 1);
    });

    await openAbout();
    await check('backup: save writes a dated file without the AI key', async () => {
      await page.locator('[data-backup-save]').focus();
      const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
      assert.match(download.suggestedFilename(), /^cslearn-kiroku-\d{4}-\d{2}-\d{2}\.json$/);
      file = path.join(downloads, download.suggestedFilename());
      await download.saveAs(file);
      const text = await readFile(file, 'utf8');
      const backup = JSON.parse(text);
      assert.equal(backup.app, 'csharp-learn-ja');
      assert.deepEqual(backup.data.progress.modules, seed.modules);
      assert.equal(backup.data.problemCode['course-w0-umbrella-tag'], backupSeed['cslearn:problem-code:course-w0-umbrella-tag']);
      assert.ok(!text.includes('secret-key-never-in-file'), 'The AI key must not be in the file');
      assert.match(await status.innerText(), /記録をファイルに保存しました（cslearn-kiroku-/);
      await page.keyboard.press('Tab');
      assert.ok(await focused('[data-backup-open]'), 'Tab moves from saving to reading');
    });

    await check('backup: reset clears the home counts', async () => {
      await page.locator('[data-reset-progress]').click();
      assert.deepEqual(await homeBars(page, site), [0, 0, 0]);
    });

    await openAbout();
    await check('backup: choosing the file shows its counts and the guide, then cancel changes nothing', async () => {
      const before = await storageSnapshot(page);
      await page.locator('[data-backup-open]').focus();
      await chooseFile(page, file);
      await preview.waitFor({ state: 'visible' });
      assert.ok(await focused('[data-backup-preview]'), 'Focus moves to the preview');
      const text = await preview.innerText();
      assert.match(text, /完了したページ 4/);
      assert.match(text, /合格した課題 1/);
      assert.match(text, /書きかけのコード 1 課題分/);
      assert.match(text, /読み込むと、ファイルの記録をこの端末の記録に足します。/);
      await page.keyboard.press('Tab');
      assert.ok(await focused('[data-backup-import]'));
      await page.keyboard.press('Tab');
      assert.ok(await focused('[data-backup-cancel]'));
      await page.keyboard.press('Enter');
      await preview.waitFor({ state: 'hidden' });
      assert.equal(await status.innerText(), '読み込みをやめました。何も書き換えていません。');
      assert.ok(await focused('[data-backup-open]'));
      assert.deepEqual(await storageSnapshot(page), before);
    });
    await check('backup: reading the file brings the home counts back', async () => {
      await chooseFile(page, file);
      await preview.waitFor({ state: 'visible' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await preview.waitFor({ state: 'hidden' });
      assert.equal(await status.innerText(), '記録を読み込みました。');
      assert.ok(await focused('[data-backup-open]'));
      assert.deepEqual(await homeBars(page, site), [2, 2, 1]);
      const stored = await storageSnapshot(page);
      assert.equal(stored['cslearn:exercise-mode:v1'], backupSeed['cslearn:exercise-mode:v1']);
      assert.equal(stored['cslearn:ai:key:v1'], backupSeed['cslearn:ai:key:v1']);
    });

    await openAbout();
    await check('backup: a file that is not JSON gives one sentence and no preview', async () => {
      await page.locator('[data-backup-file]').setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{"app":') });
      await page.waitForFunction(() => document.querySelector('[data-backup-status]')?.textContent);
      assert.equal(await status.innerText(), 'このファイルは読めませんでした。このサイトで保存したファイルを選んでください。');
      assert.ok(await preview.isHidden());
    });
    await check('backup: broken entries are counted, the drill side is named and the file text stays text', async () => {
      const backup = JSON.parse(await readFile(file, 'utf8'));
      backup.data.progress.modules['<img src=x onerror=alert(1)>'] = true;
      backup.data.progress.exercises['ok-exercise'] = 'yes';
      backup.data.drill = JSON.parse(await readFile(path.join(root, 'src/lib/fixtures/backup-v1.json'), 'utf8')).data.drill;
      await page.locator('[data-backup-file]').setInputFiles({ name: 'mixed.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
      await preview.waitFor({ state: 'visible' });
      assert.match(await preview.innerText(), /壊れていた 2 個の項目は読み込みません。/);
      assert.match(await preview.innerText(), /毎日5問で合格した段階 2/);
      assert.match(await preview.innerText(), /毎日5問は、進んでいるファイルの記録にそろえます/);
      assert.equal(await preview.locator('img').count(), 0);
      await page.locator('[data-backup-cancel]').click();
    });
    await check('backup: an unreadable record on this device stops the import and changes nothing', async () => {
      await page.evaluate((broken) => localStorage.setItem('cslearn:v1', broken), brokenProgress);
      const before = await storageSnapshot(page);
      await page.locator('[data-backup-file]').setInputFiles(file);
      await page.waitForFunction(() => document.querySelector('[data-backup-status]')?.textContent?.includes('この端末の記録を読めなかった'));
      assert.equal(await status.innerText(), 'この端末の記録を読めなかったので、読み込みをやめました（何も書き換えていません）。');
      assert.ok(await preview.isHidden());
      assert.deepEqual(await storageSnapshot(page), before);
      assert.equal(before['cslearn:v1'], brokenProgress);
    });
    await check('backup: an unreadable record on this device also stops saving', async () => {
      await page.locator('[data-backup-save]').click();
      assert.equal(await status.innerText(), 'この端末の記録に壊れて読めないところがあるので、ファイルに保存できません。');
    });
    await check('backup: a write that fails halfway puts the old values back', async () => {
      await page.evaluate(() => {
        localStorage.clear();
        localStorage.setItem('cslearn:last', 'get-started/02-setup');
        const setItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (key === 'cslearn:exercise-mode:v1') throw new DOMException('full', 'QuotaExceededError');
          return setItem.call(this, key, value);
        };
      });
      await page.locator('[data-backup-file]').setInputFiles(file);
      await preview.waitFor({ state: 'visible' });
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: 'この端末に記録を保存できませんでした' }).waitFor();
      assert.equal(await status.innerText(), 'この端末に記録を保存できませんでした。この端末の記録は元のままです。');
      assert.deepEqual(await storageSnapshot(page), { 'cslearn:last': 'get-started/02-setup' });
    });
    await check('backup: the about page reports no browser errors', async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }

  const unavailable = await browser.newContext({ viewport: { width: 375, height: 900 } });
  await unavailable.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  try {
    const blocked = await unavailable.newPage();
    await blocked.goto(`${site.url}about/`, { waitUntil: 'networkidle' });
    await check('backup: unavailable storage says it could not save', async () => {
      await blocked.locator('[data-backup-save]').click();
      assert.equal(await blocked.locator('[data-backup-status]').innerText(), 'この端末では記録を読めないので、ファイルに保存できませんでした。');
      await blocked.locator('[data-backup-file]').setInputFiles(file);
      await blocked.waitForFunction(() => document.querySelector('[data-backup-status]')?.textContent?.includes('保存できませんでした'));
      assert.equal(await blocked.locator('[data-backup-status]').innerText(), 'この端末に記録を保存できませんでした。この端末の記録は元のままです。');
    });
  } finally {
    await unavailable.close();
  }

  for (const width of [320, 375]) {
    for (const theme of ['dark', 'light']) {
      const layout = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
      try {
        const layoutPage = await layout.newPage();
        await layoutPage.goto(site.url);
        await layoutPage.evaluate((value) => { localStorage.clear(); localStorage.setItem('starlight-theme', value); }, theme);
        await layoutPage.goto(`${site.url}about/`, { waitUntil: 'networkidle' });
        await layoutPage.locator('[data-backup-file]').setInputFiles(file);
        const shown = layoutPage.locator('[data-backup-preview]');
        await shown.waitFor({ state: 'visible' });
        await check(`backup ${width}-${theme}: fits the width, 48px targets, readable text`, async () => {
          assert.equal(await layoutPage.locator('html').getAttribute('data-theme'), theme);
          await noOverflow(layoutPage, `backup ${width}-${theme}`);
          await noOverflow(layoutPage, `backup ${width}-${theme} section`, '[data-progress-backup]');
          const targets = await layoutPage.locator('[data-progress-backup] button, footer [data-backup-link]').evaluateAll((elements) =>
            elements.map((element) => {
              const box = element.getBoundingClientRect();
              return { text: element.textContent, width: box.width, height: box.height, right: box.right };
            }));
          assert.equal(targets.length, 5);
          for (const target of targets) {
            assert.ok(target.width >= 48 && target.height >= 48, `Small target ${target.text}: ${target.width} x ${target.height}`);
            assert.ok(target.right <= width, `${target.text} goes past the screen`);
          }
          const ratios = await layoutPage.locator('[data-progress-backup] :is(p, li, button), footer [data-backup-link]').evaluateAll(textContrasts);
          assert.ok(ratios.length >= 8);
          for (const { text, ratio } of ratios) assert.ok(ratio >= 4.5, `${text}: contrast ${ratio.toFixed(2)}`);
          await screenshot(layoutPage, `backup-${width}-${theme}`, layoutPage.locator('[data-progress-backup]'));
        });
      } finally {
        await layout.close();
      }
    }
  }
}

/** A file as the site saves it, with only the given parts of the record. */
const backupFile = (name, data) => ({
  name, mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify({ app: 'csharp-learn-ja', format: 1, savedOn: '2026-12-21', data })),
});
const passedStage = { sheets: 2, solved: 0, help: 0, retry: false, level: 2, due: '2026-12-24' };
const drillWith = (passed) => ({ v: 1, active: 1, next: 2, records: Object.fromEntries(Array.from({ length: passed }, (_, i) => [i + 1, passedStage])), days: {} });
// 32 stages begun and none passed: a long record that a file with 2 passed stages replaces with a short one.
const longDrill = { v: 1, active: 1, next: 2, days: {},
  records: Object.fromEntries(Array.from({ length: 32 }, (_, i) => [i + 1, { sheets: 1, solved: 0, help: 0, retry: false, level: 0, due: '' }])) };

// Runs in the page: from now on, storage holds only 10 more characters of keys and values than it does now.
function limitStorage() {
  const setItem = Storage.prototype.setItem;
  const used = () => Object.keys(localStorage).reduce((sum, key) => sum + key.length + localStorage.getItem(key).length, 0);
  const limit = used() + 10;
  Storage.prototype.setItem = function (key, value) {
    const old = this.getItem(key);
    const size = used() - (old === null ? 0 : key.length + old.length) + key.length + String(value).length;
    if (size > limit) throw new DOMException('full', 'QuotaExceededError');
    return setItem.call(this, key, value);
  };
}

// Writing back after a failed import, a change from another tab between the preview and the import,
// a late file read, the status line, the "自分で書く" count and open editors hearing about the import.
async function runBackupEdgeChecks(browser, site) {
  const context = await browser.newContext({ viewport: { width: 375, height: 900 } });
  const page = await context.newPage();
  const other = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const status = page.locator('[data-backup-status]');
  const preview = page.locator('[data-backup-preview]');
  const fileInput = page.locator('[data-backup-file]');
  const drillKey = 'cslearn:drill:v1';
  const draftKey = 'cslearn:problem-code:course-w0-umbrella-tag';
  const seedStorage = (target, entries) => target.evaluate((pairs) => {
    localStorage.clear();
    for (const [key, value] of Object.entries(pairs)) localStorage.setItem(key, value);
  }, entries);
  const openAbout = async () => {
    await page.goto(`${site.url}about/`, { waitUntil: 'networkidle' });
    await page.locator('[data-progress-backup]').scrollIntoViewIfNeeded();
  };
  const choose = async (file) => {
    await fileInput.setInputFiles(file);
    await preview.waitFor({ state: 'visible' });
  };
  try {
    await page.goto(site.url);
    await other.goto(site.url);

    await seedStorage(page, {});
    await openAbout();
    await check('backup edge: the status line is in the page from the start, with no text', async () => {
      const line = page.locator('[data-progress-backup]').getByRole('status');
      assert.equal(await line.count(), 1);
      assert.equal(await line.innerText(), '');
      assert.notEqual(await line.evaluate((element) => getComputedStyle(element).display), 'none');
    });
    await check('backup edge: the guide names the AI key, names inside code and drafts kept by a reset', async () => {
      assert.match(await page.locator('[data-progress-backup]').innerText(), /設定に保存した AI のキーは入りません。書きかけのコードは、中に書いた名前なども、そのまま入ります。/);
      assert.match(await page.locator('main').innerText(), /書きかけのコードはリセットでは消えず、この端末のものがファイルより優先されます。/);
    });

    await check('backup edge: a file with only "自分で書く" results counts them', async () => {
      await choose(backupFile('rewrite.json', { rewrite: { 'get-started/04-variables-and-types/declare.cs#1': '自分で書けた' } }));
      const text = await preview.innerText();
      assert.match(text, /「自分で書く」で合格した段 1/);
      assert.doesNotMatch(text, /記録は入っていません/);
      await page.locator('[data-backup-cancel]').click();
    });

    await check('backup edge: a late read of an earlier file does not replace the later one', async () => {
      await page.evaluate(() => {
        const text = Blob.prototype.text;
        File.prototype.text = function () {
          const result = text.call(this);
          return this.name === 'slow.json' ? new Promise((resolve) => setTimeout(() => resolve(result), 800)) : result;
        };
      });
      const slow = backupFile('slow.json', { progress: { modules: { 'get-started/01-what-is-csharp': true, 'get-started/02-setup': true } } });
      await fileInput.setInputFiles(slow);
      await choose(backupFile('fast.json', { progress: { problems: { 'course-w0-umbrella-tag': true } } }));
      await page.waitForTimeout(1200);
      assert.match(await preview.innerText(), /合格した課題 1/);
      assert.doesNotMatch(await preview.innerText(), /完了したページ/);
      await page.locator('[data-backup-cancel]').click();
      await fileInput.setInputFiles(slow);
      await page.locator('[data-backup-save]').click();
      await page.waitForTimeout(1200);
      assert.ok(await preview.isHidden(), 'A read that ends after saving does not open the preview');
      await fileInput.setInputFiles(slow);
      await fileInput.setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{"app":') });
      await page.waitForTimeout(1200);
      assert.ok(await preview.isHidden(), 'A read that ends after a broken file does not open the preview');
      assert.equal(await status.innerText(), 'このファイルは読めませんでした。このサイトで保存したファイルを選んでください。');
    });

    await check('backup edge: a key another tab wrote after the preview stops the import and the preview is shown again', async () => {
      await seedStorage(page, { 'cslearn:v1': JSON.stringify({ modules: { 'get-started/01-what-is-csharp': true } }) });
      await openAbout();
      await choose(backupFile('pages.json', { progress: { modules: { 'get-started/02-setup': true } } }));
      const fromOtherTab = JSON.stringify({ modules: { 'get-started/01-what-is-csharp': true, 'get-started/03-hello-world': true } });
      await other.evaluate((value) => localStorage.setItem('cslearn:v1', value), fromOtherTab);
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: '別の画面で記録が変わった' }).waitFor();
      assert.equal(await status.innerText(), '別の画面で記録が変わったので、もう一度確かめてください。');
      assert.ok(await preview.isVisible(), 'The preview is shown again');
      assert.equal(await page.evaluate(() => localStorage.getItem('cslearn:v1')), fromOtherTab, 'Nothing was written');
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: '記録を読み込みました。' }).waitFor();
      assert.deepEqual(Object.keys(JSON.parse(await page.evaluate(() => localStorage.getItem('cslearn:v1'))).modules).sort(),
        ['get-started/01-what-is-csharp', 'get-started/02-setup', 'get-started/03-hello-world']);
    });

    await check('backup edge: cancelling while another tab holds the import turn writes nothing', async () => {
      const kept = JSON.stringify({ modules: { 'get-started/01-what-is-csharp': true } });
      await seedStorage(page, { 'cslearn:v1': kept });
      await openAbout();
      await choose(backupFile('pages.json', { progress: { modules: { 'get-started/02-setup': true } } }));
      // The other tab holds the turn until it is told to let go.
      await other.evaluate(() => {
        window.letGo = new Promise((resolve) => { window.release = resolve; });
        window.held = new Promise((resolve) => navigator.locks.request('csharp-learn-ja backup import', () => { resolve(); return window.letGo; }));
        return window.held;
      });
      await page.locator('[data-backup-import]').click();
      await page.locator('[data-backup-cancel]').click();
      await status.filter({ hasText: '読み込みをやめました' }).waitFor();
      await other.evaluate(() => window.release());
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => localStorage.getItem('cslearn:v1')), kept, 'Nothing was written');
      assert.equal(await status.innerText(), '読み込みをやめました。何も書き換えていません。');
    });
    await check('backup edge: a daily drill side that changed after the preview stops the import and the preview names the new side', async () => {
      await seedStorage(page, {});
      await openAbout();
      await choose(backupFile('drill.json', { drill: drillWith(2) }));
      assert.match(await preview.innerText(), /進んでいるファイルの記録にそろえます/);
      const ahead = JSON.stringify(drillWith(3));
      await other.evaluate(([key, value]) => localStorage.setItem(key, value), [drillKey, ahead]);
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: '別の画面で記録が変わった' }).waitFor();
      assert.match(await preview.innerText(), /進んでいるこの端末の記録をそのまま残します/);
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: '記録を読み込みました' }).waitFor();
      assert.equal(Object.keys(JSON.parse(await page.evaluate((key) => localStorage.getItem(key), drillKey)).records).length, 3);
    });

    await check('backup edge: a full storage gets the old long daily drill record back', async () => {
      await seedStorage(page, { [drillKey]: JSON.stringify(longDrill) });
      await openAbout();
      const before = await storageSnapshot(page);
      const freed = before[drillKey].length - JSON.stringify(drillWith(2)).length;
      assert.ok(freed > 1000, `The short record frees ${freed} characters`);
      await choose(backupFile('full.json', { drill: drillWith(2), problemCode: {
        'course-w0-umbrella-tag': 'x'.repeat(Math.floor(freed / 2)), 'course-w0-notice-marks': 'y'.repeat(before[drillKey].length),
      } }));
      await page.evaluate(limitStorage);
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: 'この端末に記録を保存できませんでした' }).waitFor();
      assert.equal(await status.innerText(), 'この端末に記録を保存できませんでした。この端末の記録は元のままです。');
      assert.deepEqual(await storageSnapshot(page), before);
    });

    await check('backup edge: writing back leaves alone a key another tab wrote during the import', async () => {
      await seedStorage(page, { [drillKey]: JSON.stringify(longDrill) });
      await openAbout();
      await choose(backupFile('race.json', { drill: drillWith(2), problemCode: { 'course-w0-umbrella-tag': 'x', 'course-w0-notice-marks': 'y' } }));
      const fromOtherTab = JSON.stringify(drillWith(1));
      await page.evaluate(([key, value]) => {
        const setItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, text) {
          if (name === 'cslearn:problem-code:course-w0-notice-marks') {
            setItem.call(this, key, value);
            throw new DOMException('full', 'QuotaExceededError');
          }
          return setItem.call(this, name, text);
        };
      }, [drillKey, fromOtherTab]);
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: 'この端末に記録を保存できませんでした' }).waitFor();
      assert.deepEqual(await storageSnapshot(page), { [drillKey]: fromOtherTab });
    });

    await check('backup edge: an open problem editor shows an imported draft until someone types', async () => {
      await seedStorage(page, {});
      await other.goto(`${site.url}${firstProblem}/`, { waitUntil: 'networkidle' });
      const editor = other.locator('learn-code[data-problem-id="course-w0-umbrella-tag"]');
      await editor.scrollIntoViewIfNeeded();
      const content = editor.locator('.cm-content');
      await content.waitFor();
      const starter = await content.innerText();
      await openAbout();
      await choose(backupFile('draft.json', { problemCode: { 'course-w0-umbrella-tag': 'Console.WriteLine("ファイルの下書き");' } }));
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: '記録を読み込みました' }).waitFor();
      await other.waitForFunction(() => document.querySelector('learn-code[data-problem-id="course-w0-umbrella-tag"] .cm-content')?.textContent?.includes('ファイルの下書き'));
      assert.notEqual(starter, await content.innerText());
      await content.focus();
      await other.keyboard.press('ControlOrMeta+End');
      await other.keyboard.insertText('// 手で書いた');
      await other.waitForFunction((key) => localStorage.getItem(key)?.includes('手で書いた'), draftKey);
      // Another write from outside while the editor holds typed code: the typed code stays.
      await page.evaluate((key) => localStorage.setItem(key, 'Console.WriteLine("別の下書き");'), draftKey);
      await other.evaluate(() => window.dispatchEvent(new Event('cslearn:progress')));
      await other.waitForTimeout(300);
      assert.match(await content.innerText(), /手で書いた/);
      assert.doesNotMatch(await content.innerText(), /別の下書き/);
    });

    await check('backup edge: the open "自分で書く" level shows a result read from a file', async () => {
      await seedStorage(page, {});
      await other.goto(`${site.url}get-started/04-variables-and-types/`, { waitUntil: 'networkidle' });
      const panel = other.locator('learn-code:has([data-rewrite])').first();
      await panel.scrollIntoViewIfNeeded();
      await panel.locator('.cm-content').waitFor();
      await panel.locator('[data-action="rewrite"]').click();
      await panel.locator('[data-level="1"][aria-pressed=true]').waitFor({ timeout: 120000 });
      const achievement = panel.locator('[data-achievement]');
      assert.ok(await achievement.isHidden());
      const key = `${await panel.locator('[data-rewrite]').getAttribute('data-rewrite')}#1`;
      await openAbout();
      await choose(backupFile('rewrite.json', { rewrite: { [key]: '自分で書けた' } }));
      await page.locator('[data-backup-import]').click();
      await status.filter({ hasText: '記録を読み込みました' }).waitFor();
      await achievement.waitFor({ state: 'visible' });
      assert.equal(await achievement.innerText(), '記録　自分で書けた');
      // In the same page the signal is the window event the import sends.
      await other.evaluate(() => localStorage.removeItem('cslearn:rewrite:v1'));
      await other.evaluate(() => window.dispatchEvent(new Event('cslearn:progress')));
      await achievement.waitFor({ state: 'hidden' });
    });
    await check('backup edge: no browser errors', async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }
}

// "もう一度、自分で書く": exercises solved with the answer open lead from the home page back to
// the exercise, and from there to the next one, until none is left.
async function runRetryChecks(browser, site) {
  const listFile = 'exercise-pages.json';
  const modesKey = 'cslearn:exercise-mode:v1';
  const list = JSON.parse(await readFile(path.join(root, 'dist', listFile), 'utf8'));
  await check('retry: the built page of every listed exercise carries its mark once', async () => {
    assert.ok(list.length > 0);
    const pages = new Map();
    for (const { id, page } of list) {
      if (!pages.has(page)) pages.set(page, await readFile(path.join(root, 'dist', page, 'index.html'), 'utf8'));
      assert.equal(pages.get(page).split(` id="exercise-${id}"`).length - 1, 1, `${page} #exercise-${id}`);
    }
  });

  const strings = 'get-started/05-strings';
  // On the strings page, ex4 is written before ex3. ex3's record comes first here on purpose.
  const helped = { 'unity-basics-01-ex1': 'helped', 'gs-05-ex3': 'helped', 'gs-05-ex4': 'helped', 'gs-05-ex1': 'alone', 'removed-exercise': 'helped' };
  const titleOf = (id) => list.find((item) => item.id === id).title;
  const answer = (file) => readFile(path.join(root, 'code', file), 'utf8');
  const entryOf = (page) => page.locator('[data-retry-entry]');
  const exerciseOf = (page, id) => page.locator(`#exercise-${id}`);
  const store = (page, value) => page.evaluate(([key, text]) => {
    if (text === null) localStorage.removeItem(key);
    else localStorage.setItem(key, text);
  }, [modesKey, typeof value === 'object' && value ? JSON.stringify(value) : value]);
  const open = async (context, id = '') => {
    const page = await context.newPage();
    page.on('dialog', (dialog) => dialog.accept());
    await page.goto(site.url + (id ? `${id}/` : ''), { waitUntil: 'networkidle' });
    return page;
  };
  const solve = async (page, id, file, message) => {
    const exercise = exerciseOf(page, id);
    // The editor loads when the exercise comes near the window.
    await exercise.scrollIntoViewIfNeeded();
    await exercise.locator('.cm-content').focus();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(await answer(file));
    await exercise.locator('[data-action="grade"]').click();
    const status = exercise.locator('[data-status]');
    await status.filter({ hasText: /正解|✕/ }).waitFor({ timeout: 120000 });
    assert.equal(await status.innerText(), message);
  };
  /** The exercise starts below the fixed header and inside the window, with the keyboard position in it. */
  const landed = async (page, id) => {
    const exercise = exerciseOf(page, id);
    await page.waitForLoadState('networkidle');
    // Diagrams and editors that load on arrival must not push the exercise away.
    await page.waitForTimeout(500);
    const place = await exercise.evaluate((element) => ({
      top: element.getBoundingClientRect().top,
      header: Math.max(...Array.from(document.querySelectorAll('header.header, mobile-starlight-toc nav'), (bar) => bar.getBoundingClientRect().bottom)),
    }));
    assert.ok(place.top >= place.header - 1 && place.top < 667 / 2, `${id} starts at ${place.top}, the header ends at ${place.header}`);
    assert.equal(new URL(page.url()).hash, `#exercise-${id}`);
    assert.equal(await page.locator('[data-return-ticket]').isVisible(), false, 'Going on is not a detour');
    await page.keyboard.press('Tab');
    assert.ok(await exercise.evaluate((element) => element.contains(document.activeElement)), 'Tab goes into the exercise');
  };

  const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
  const errors = [];
  const requests = [];
  context.on('page', (page) => page.on('pageerror', (error) => errors.push(error.message)));
  context.on('request', (request) => { if (request.url().endsWith(listFile)) requests.push(request.url()); });
  try {
    const home = await open(context);
    await check('retry: without such an exercise, or with a broken record, nothing shows and no list is downloaded', async () => {
      for (const value of [null, { 'gs-05-ex1': 'alone' }, '{"a":', '["x"]', '"helped"', 'null', { 'gs-05-ex1': ['helped'], 'gs-05-ex2': true }]) {
        await store(home, value);
        await home.reload({ waitUntil: 'networkidle' });
        assert.equal(await entryOf(home).isVisible(), false, JSON.stringify(value));
      }
      assert.deepEqual(requests, []);
      // Only an exercise the site no longer has: the list is needed to know that, but nothing shows.
      await store(home, { 'removed-exercise': 'helped' });
      await home.reload({ waitUntil: 'networkidle' });
      assert.equal(requests.length, 1);
      assert.equal(await entryOf(home).isVisible(), false);
    });
    await check('retry: when the list cannot be downloaded nothing shows, and it comes back with the connection', async () => {
      await store(home, helped);
      for (const answerWith of [(route) => route.abort(), (route) => route.fulfill({ status: 404, body: 'no' }), (route) => route.fulfill({ status: 200, body: '<html>' })]) {
        await context.route(`**/${listFile}`, answerWith);
        await home.reload({ waitUntil: 'networkidle' });
        assert.equal(await entryOf(home).isVisible(), false);
        await context.unroute(`**/${listFile}`);
        await home.evaluate(() => window.dispatchEvent(new Event('online')));
        await entryOf(home).waitFor({ state: 'visible' });
      }
    });

    const page = await open(context);
    await check('retry: the home entry counts the exercises and the keyboard opens the first in reading order', async () => {
      assert.match((await entryOf(page).innerText()).replace(/\s+/g, ' '), /もう一度、自分で書く 3 問$/);
      await entryOf(page).focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(`**/${strings}/#exercise-gs-05-ex4`);
      await landed(page, 'gs-05-ex4');
    });
    const box = (id) => exerciseOf(page, id).locator('[data-retry-next]');
    await check('retry: solving it without the answer lowers the count in another tab and offers the next one', async () => {
      assert.equal(await box('gs-05-ex4').innerText(), '');
      await solve(page, 'gs-05-ex4', `${strings}/ex4.cs`, '✓ 正解');
      await box('gs-05-ex4').locator('a').waitFor();
      assert.equal(await box('gs-05-ex4').locator('p').innerText(), 'もう一度、自分で書く演習は、あと 2 問です。');
      assert.equal(await box('gs-05-ex4').locator('a').innerText(), `次の1問へ: ${titleOf('gs-05-ex3')}`);
      assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key))['gs-05-ex4'], modesKey), 'alone');
      await entryOf(home).filter({ hasText: '2 問' }).waitFor();
    });
    await check('retry: an exercise that never needed its answer offers nothing', async () => {
      await solve(page, 'gs-05-ex1', `${strings}/ex1.cs`, '✓ 正解');
      await page.waitForTimeout(300);
      assert.equal(await box('gs-05-ex1').innerText(), '');
    });
    await check('retry: an exercise on the same page whose answer is still open says how to start again', async () => {
      const next = exerciseOf(page, 'gs-05-ex3');
      await next.locator('[data-action="solution"]').click();
      await next.locator('[data-solution]').waitFor();
      await box('gs-05-ex4').locator('a').focus();
      await page.keyboard.press('Enter');
      await landed(page, 'gs-05-ex3');
      await next.locator('[data-status]').filter({ hasText: /^解答を閉じて書き直すには、「リセット」を押します。$/ }).waitFor();
      // Solving with the answer open keeps the exercise in the count.
      await solve(page, 'gs-05-ex3', `${strings}/ex3.cs`, '✓ 正解（見本を見て書けた）');
      assert.equal(await box('gs-05-ex3').innerText(), '');
      await next.locator('[data-action="reset"]').click();
      await solve(page, 'gs-05-ex3', `${strings}/ex3.cs`, '✓ 正解');
      await box('gs-05-ex3').locator('a').waitFor();
      await box('gs-05-ex3').filter({ hasText: `あと 1 問です。` }).waitFor();
      assert.equal(await box('gs-05-ex3').locator('a').innerText(), `次の1問へ: ${titleOf('unity-basics-01-ex1')}`);
      // Only the exercise solved last offers the way on, so the count is read out once.
      assert.equal(await box('gs-05-ex4').innerText(), '');
    });
    await check('retry: a change that leaves the count as it is does not write the message again', async () => {
      const writes = await box('gs-05-ex3').evaluate(async (element) => {
        let count = 0;
        const observer = new MutationObserver((records) => { count += records.filter(({ type }) => type !== 'attributes').length; });
        observer.observe(element, { childList: true, characterData: true, subtree: true });
        window.dispatchEvent(new Event('online'));
        await new Promise((resolve) => setTimeout(resolve, 300));
        observer.disconnect();
        return count;
      });
      assert.equal(writes, 0);
    });
    await check('retry: the link says how to start again even when the address already names that exercise', async () => {
      await store(page, { 'gs-05-ex1': 'helped', 'gs-05-ex3': 'helped', 'unity-basics-01-ex1': 'helped' });
      await page.goto(`${site.url}${strings}/#exercise-gs-05-ex1`, { waitUntil: 'networkidle' });
      await page.reload({ waitUntil: 'networkidle' });
      await exerciseOf(page, 'gs-05-ex1').locator('[data-action="solution"]').click();
      await exerciseOf(page, 'gs-05-ex1').locator('[data-solution]').waitFor();
      await solve(page, 'gs-05-ex3', `${strings}/ex3.cs`, '✓ 正解');
      await box('gs-05-ex3').locator('a').click();
      await exerciseOf(page, 'gs-05-ex1').locator('[data-status]').filter({ hasText: /「リセット」を押します。$/ }).waitFor();
    });
    await check('retry: when the result cannot be saved, no count that differs from the home page shows', async () => {
      // The list is already loaded here: the exercise solved before shows its way on, and must keep it.
      const shown = await box('gs-05-ex3').innerText();
      assert.match(shown, /あと 2 問です。/);
      await exerciseOf(page, 'gs-05-ex1').locator('[data-action="reset"]').click();
      await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
      await solve(page, 'gs-05-ex1', `${strings}/ex1.cs`, '✓ 正解（進捗を保存できませんでした）');
      await page.waitForTimeout(300);
      assert.equal(await box('gs-05-ex1').innerText(), '');
      assert.equal(await box('gs-05-ex3').innerText(), shown);
      // Go on as after the checks above: a fresh page, one exercise left, its link in place.
      await page.reload({ waitUntil: 'networkidle' });
      await store(page, { 'gs-05-ex3': 'helped', 'unity-basics-01-ex1': 'helped' });
      await page.reload({ waitUntil: 'networkidle' });
      await solve(page, 'gs-05-ex3', `${strings}/ex3.cs`, '✓ 正解');
      await box('gs-05-ex3').locator('a').waitFor();
    });
    await check('retry: the last one is on a Unity page, and solving it removes the home entry without losing the focus', async () => {
      await entryOf(home).filter({ hasText: '1 問' }).waitFor();
      await entryOf(home).focus();
      await box('gs-05-ex3').locator('a').click();
      await page.waitForURL(`**/${firstUnity}/#exercise-unity-basics-01-ex1`);
      await landed(page, 'unity-basics-01-ex1');
      await solve(page, 'unity-basics-01-ex1', `${firstUnity}/ex1.cs`, '✓ 正解');
      await entryOf(home).waitFor({ state: 'hidden' });
      assert.ok(await home.evaluate(() => document.activeElement.matches('.progress-overview-actions a')));
      assert.equal(await box('unity-basics-01-ex1').innerText(), '');
    });
    await check('retry: needing the answer for another exercise of the page brings the way on back', async () => {
      // Start from a record with nothing left to try again, not even an exercise the site no longer has.
      await store(page, { 'unity-basics-01-ex1': 'alone' });
      const second = exerciseOf(page, 'unity-basics-01-ex2');
      await second.locator('[data-action="solution"]').click();
      await second.locator('[data-solution]').waitFor();
      await solve(page, 'unity-basics-01-ex2', `${firstUnity}/ex2.cs`, '✓ 正解（見本を見て書けた）');
      await box('unity-basics-01-ex1').filter({ hasText: 'あと 1 問です。' }).waitFor({ timeout: 5000 });
      assert.equal(await box('unity-basics-01-ex1').locator('a').innerText(), `次の1問へ: ${titleOf('unity-basics-01-ex2')}`);
    });
    await check('retry: going back to the home page shows the count as it is now', async () => {
      await store(page, helped);
      const back = await open(context);
      await entryOf(back).filter({ hasText: '3 問' }).waitFor();
      await entryOf(back).click();
      await back.waitForURL(`**/${strings}/#exercise-gs-05-ex4`);
      await store(back, { ...helped, 'gs-05-ex4': 'alone' });
      await back.goBack({ waitUntil: 'networkidle' });
      await entryOf(back).filter({ hasText: '2 問' }).waitFor();
      // A page kept by the browser is not loaded again. Playwright turns that off, so its event is sent by hand.
      await store(back, { 'gs-05-ex3': 'helped' });
      await back.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
      await entryOf(back).filter({ hasText: '1 問' }).waitFor();
      await back.close();
    });

    await check('retry: a file read in another tab updates the open home page and exercise', async () => {
      await store(home, { 'gs-05-ex4': 'helped', 'gs-05-ex3': 'helped' });
      await page.goto(`${site.url}${strings}/`, { waitUntil: 'networkidle' });
      await exerciseOf(page, 'gs-05-ex4').scrollIntoViewIfNeeded();
      await exerciseOf(page, 'gs-05-ex4').locator('.cm-content').waitFor();
      await solve(page, 'gs-05-ex4', `${strings}/ex4.cs`, '✓ 正解');
      await box('gs-05-ex4').filter({ hasText: 'あと 1 問です。' }).waitFor();
      const link = box('gs-05-ex4').locator('a');
      await link.focus();
      const about = await open(context, 'about');
      await about.locator('[data-backup-file]').setInputFiles(backupFile('modes.json', { exerciseModes: { 'unity-basics-01-ex1': 'helped' } }));
      await about.locator('[data-backup-import]').click();
      await box('gs-05-ex4').filter({ hasText: 'あと 2 問です。' }).waitFor();
      assert.ok(await link.evaluate((element) => element === document.activeElement), 'The link keeps the focus');
      await entryOf(home).filter({ hasText: '2 問' }).waitFor();
      await about.close();
    });
    await check('retry: a reset in another tab clears the open home page and exercise, and the focus stays in the exercise', async () => {
      await home.locator('[data-reset-progress]').first().click();
      await entryOf(home).waitFor({ state: 'hidden' });
      await page.waitForFunction(() => !document.querySelector('#exercise-gs-05-ex4 [data-retry-next]').childElementCount);
      assert.ok(await exerciseOf(page, 'gs-05-ex4').evaluate((element) => element.contains(document.activeElement)));
      // After the reset this exercise is a new one: solving it offers nothing, whatever else is left.
      await store(home, { 'gs-05-ex3': 'helped' });
      await solve(page, 'gs-05-ex4', `${strings}/ex4.cs`, '✓ 正解');
      await page.waitForTimeout(300);
      assert.equal(await box('gs-05-ex4').innerText(), '');
    });
    await check('retry: no browser errors', async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }

  const unavailable = await browser.newContext();
  await unavailable.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  try {
    await check('retry: unavailable storage shows no entry', async () => {
      const page = await open(unavailable);
      assert.equal(await entryOf(page).isVisible(), false);
    });
  } finally {
    await unavailable.close();
  }

  for (const width of [320, 375, 1280]) {
    for (const theme of ['dark', 'light']) {
      const layout = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
      try {
        await check(`retry ${width}-${theme}: fits the width, 48px targets apart from each other, readable text`, async () => {
          const page = await open(layout);
          // A due question too, so every link of the home page shows at once.
          await page.evaluate(() => localStorage.setItem('cslearn:review:v1', JSON.stringify({ v: 1, quizzes: {
            'about-quiz': { page: 'about', items: { q1: { stage: 0, due: '2026-01-01' } } } } })));
          await store(page, helped);
          await page.reload({ waitUntil: 'networkidle' });
          await entryOf(page).waitFor({ state: 'visible' });
          const measure = async (selector, count) => {
            const targets = await page.locator(selector).evaluateAll((elements) => elements.filter((element) => element.getClientRects().length)
              .map((element) => {
                const { left, right, top, bottom } = element.getBoundingClientRect();
                return { text: element.textContent.trim(), left, right, top, bottom };
              }));
            assert.ok(targets.length >= count, `${targets.length} targets`);
            for (const [index, a] of targets.entries()) {
              assert.ok(a.right - a.left >= 48 && a.bottom - a.top >= 48, `Small target ${a.text}: ${a.right - a.left} x ${a.bottom - a.top}`);
              assert.ok(a.left >= 0 && a.right <= width, `${a.text} goes past the screen`);
              for (const b of targets.slice(index + 1)) {
                assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, `${a.text} overlaps ${b.text}`);
              }
            }
            const ratios = await page.locator(selector).evaluateAll(textContrasts);
            for (const { text, ratio } of ratios) assert.ok(ratio >= 4.5, `${text}: contrast ${ratio.toFixed(2)}`);
          };
          await measure('.progress-overview-actions a', 5);
          await noOverflow(page, `retry home ${width}-${theme}`);
          await screenshot(page, `retry-home-${width}-${theme}`, page.locator('[data-progress-overview]'));
          await page.goto(`${site.url}${strings}/#exercise-gs-05-ex4`, { waitUntil: 'networkidle' });
          await exerciseOf(page, 'gs-05-ex4').locator('.cm-content').waitFor();
          await solve(page, 'gs-05-ex4', `${strings}/ex4.cs`, '✓ 正解');
          await exerciseOf(page, 'gs-05-ex4').locator('[data-retry-next] a').waitFor();
          await measure('#exercise-gs-05-ex4 :is(button, [data-retry-next] a)', 5);
          await noOverflow(page, `retry exercise ${width}-${theme}`);
          await screenshot(page, `retry-exercise-${width}-${theme}`, exerciseOf(page, 'gs-05-ex4'));
        });
      } finally {
        await layout.close();
      }
    }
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
    // `--retry` runs only the checks of "もう一度、自分で書く".
    if (!process.argv.includes('--retry')) {
      for (const width of [375, 1280]) {
        for (const theme of ['dark', 'light']) {
          for (const state of ['empty', 'seeded']) {
            await runViewport(browser, site, counts, width, theme, state);
          }
        }
      }
      await runNarrowUnityChecks(browser, site);
      await runStorageChecks(browser, site);
      await runBackupChecks(browser, site);
      await runEditorColorChecks(browser, site);
    }
    await runRetryChecks(browser, site);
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
