import assert from 'node:assert/strict';
import { access, mkdir, readFile, readdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { conceptRecaps } from '../src/data/concept-recaps.mjs';
import { concepts } from '../src/data/concepts.mjs';
import { parseShard, selectTasks, takeShard } from './shard.mjs';
import { startStaticServer } from './static-server.mjs';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { seriesName, stepPages, tierFamily } from '../src/lib/tier-model.mjs';
import { loadEntries } from './check-tiers.mjs';

const shots = process.env.NAV_SCREENSHOTS_DIR || path.join(os.tmpdir(), 'csharp-learn-shots-nav');
const dist = new URL('../dist/', import.meta.url);
const proceduralMeshSlugs = [
  '01-creating-a-mesh', '02-square-grid', '03-modified-grid', '04-triangle-grid',
  '05-uv-sphere', '06-cube-sphere', '07-seamless-cube-sphere', '08-octasphere',
  '09-geodesic-octasphere', '10-icosphere',
];
const pseudorandomNoiseSlugs = [
  '01-hashing', '02-hashing-space', '03-value-noise', '04-perlin-noise',
  '05-noise-variants', '06-voronoi-noise', '07-simplex-noise',
];
const pseudorandomSurfaceSlugs = [
  '01-surface-elevation', '02-simplex-derivatives', '03-perlin-derivatives', '04-voronoi-derivatives',
  '05-spherical-elevation', '06-surface-flow',
];
const surfaceSeries = {
  directory: 'pseudorandom-surfaces',
  label: 'Pseudorandom Surfaces',
  lessons: pseudorandomSurfaceSlugs,
  previous: 'pseudorandom-noise/07-simplex-noise/',
  previewAlt: /起伏/,
};
const prototypeSeries = {
  directory: 'prototypes',
  label: 'Prototypes',
  lessons: ['01-paddle-square', '02-minecomb', '03-runner-2', '04-maze-2',
    '05-serpensquares', '06-match-3', '07-bouncy-ball-shooter'],
  previous: 'pseudorandom-surfaces/06-surface-flow/',
  previewAlt: /球/,
};
const towerDefenseSeries = {
  directory: 'tower-defense',
  label: 'Tower Defense',
  lessons: ['01-the-board', '02-enemies', '03-towers', '04-ballistics', '05-scenarios', '06-animation'],
  previous: 'prototypes/07-bouncy-ball-shooter/',
  previewAlt: /登場・移動・退場/,
};
const flowSeries = {
  directory: 'flow',
  label: 'Flow',
  lessons: ['01-texture-distortion', '02-directional-flow', '03-waves', '04-looking-through-water'],
  previous: 'tower-defense/06-animation/',
  previewAlt: /深さ.*景色/,
  checkSliders: true,
};
const customSrpSeries = {
  directory: 'custom-srp',
  label: 'Custom SRP',
  lessons: ['01-custom-render-pipeline', '02-draw-calls', '03-directional-lights', '04-directional-shadows', '05-baked-light', '06-shadow-masks', '07-lod-and-reflections', '08-complex-maps', '09-point-and-spot-lights', '10-point-and-spot-shadows', '11-post-processing', '12-hdr', '13-color-grading', '14-multiple-cameras', '15-particles', '16-render-scale', '17-fxaa'],
  previous: 'flow/04-looking-through-water/',
  previewAlt: /輪郭.*なめらか/,
  checkSliders: true,
};
const hexMapSeries = {
  directory: 'hex-map',
  label: 'Hex Map',
  lessons: [
    '01-creating-a-hexagonal-grid', '02-blending-cell-colors', '03-elevation-and-terraces',
    '04-irregularity', '05-larger-maps', '06-rivers',
    '07-roads', '08-water', '09-terrain-features', '10-walls',
    '11-more-features', '12-saving-and-loading',
    '13-managing-maps', '14-terrain-textures',
    '15-distances', '16-pathfinding',
    '17-limited-movement', '18-units',
    '19-animating-movement', '20-fog-of-war',
    '21-exploration', '22-advanced-vision',
    '23-generating-land', '24-regions-and-erosion',
    '25-water-cycle', '26-biomes-and-rivers', '27-wrapping',
  ],
  previous: 'custom-srp/17-fxaa/',
  previewAlt: /東西の端をつなぎ、川や道が継ぎ目を越える地図/,
  checkSliders: true,
};
const meshBasicsSeries = {
  directory: 'mesh-basics',
  label: 'Mesh Basics',
  lessons: ['01-procedural-grid', '02-rounded-cube', '03-cube-sphere', '04-mesh-deformation'],
  previous: 'hex-map/27-wrapping/',
  previewAlt: /押すとへこみ、バネと減衰で元の形へ戻る球/,
  checkSliders: true,
};
const marchingSquaresSeries = {
  directory: 'marching-squares',
  label: 'Marching Squares',
  lessons: ['01-partitioning-space', '02-sharing-and-crossing', '03-staying-sharp', '04-erecting-walls', '05-being-colorful'],
  previous: 'mesh-basics/04-mesh-deformation/',
  previewAlt: /3色の境目を1点でそろえ、空いた側にだけ壁が立つ地形/,
  checkSliders: true,
};
const renderingSeries = {
  directory: 'rendering',
  label: 'Rendering',
  lessons: ['01-matrices', '02-shader-fundamentals', '03-combining-textures', '04-the-first-light', '05-multiple-lights', '06-bumpiness', '07-shadows', '08-reflections', '09-complex-materials', '10-more-complexity', '11-transparency', '12-semitransparent-shadows', '13-deferred-shading', '14-fog', '15-deferred-lights', '16-static-lighting', '17-mixed-lighting', '18-realtime-gi-probe-volumes-lod-groups', '19-gpu-instancing', '20-parallax'],
  previous: 'marching-squares/05-being-colorful/',
  previewAlt: /読む UV をずらして、平らな板のタイルが持ち上がり溝が沈んで見える床/,
  checkSliders: true,
};
const advancedRenderingSeries = {
  directory: 'advanced-rendering',
  label: 'Advanced Rendering',
  lessons: ['01-flat-and-wireframe-shading', '02-tessellation', '03-surface-displacement', '04-bloom', '05-depth-of-field', '06-fxaa', '07-triplanar-mapping'],
  previous: 'rendering/20-parallax/',
  previewAlt: /UV を使わずに、横の面は石畳、上を向いた面は草の模様を貼った地面と物/,
  checkSliders: true,
};
const finalMeshSlugs = proceduralMeshSlugs.slice(-2);
let passed = 0;
let imageCount = 0;

async function check(name, run) {
  await run();
  passed++;
  console.log(`成功 ${name}`);
}

async function screenshot(page, name) {
  await noOverflow(page, name);
  await page.screenshot({ path: path.join(shots, `${name}.png`), animations: 'disabled' });
  imageCount++;
}

async function noOverflow(page, description) {
  const dimensions = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  assert.ok(dimensions.scroll <= dimensions.client + 1,
    `${description}: horizontal overflow ${dimensions.scroll} > ${dimensions.client}`);
}

async function checkMeshDiagrams(page, label, theme) {
  const diagrams = page.locator('main cs-learn-viz[data-id="mesh-steps"]');
  assert.ok(await diagrams.count() >= 1);
  for (const diagram of await diagrams.all()) {
    await diagram.scrollIntoViewIfNeeded();
    const svg = diagram.locator('.viz-stage svg');
    await svg.waitFor({ state: 'visible' });
    assert.equal(await diagram.locator('.viz-player').getAttribute('data-viz-theme'), theme);
    const note = diagram.locator('.viz-note');
    const first = await note.innerText();
    const next = diagram.getByRole('button', { name: '次の段階へ', exact: true });
    let steps = 1;
    while (await next.isEnabled()) {
      const before = await note.innerText();
      await next.press('Enter');
      assert.notEqual(await note.innerText(), before);
      assert.equal(await svg.isVisible(), true);
      await noOverflow(page, `${label} diagram step ${++steps}`);
    }
    assert.ok(steps >= 2);
    await diagram.getByRole('button', { name: '最初から', exact: true }).click();
    assert.equal(await note.innerText(), first);
    await noOverflow(page, `${label} diagram`);
  }
}

async function checkVisualHeight(page, width, theme, label) {
  if (width === 320) return;
  const { bodyHeight, visualHeight } = await page.locator('main .sl-markdown-content').evaluate(async (body) => {
    await document.fonts.ready;
    const visuals = [...body.querySelectorAll('img, .viz-stage > svg, svg[data-mesh-plate]')]
      .filter((visual) => !visual.closest('details:not([open])') && visual.checkVisibility());
    for (const image of visuals.filter((visual) => visual instanceof HTMLImageElement)) {
      image.loading = 'eager';
      await image.decode();
    }
    const bounds = body.getBoundingClientRect();
    // The shared knowledge-map appendix follows the lesson's authored body.
    const appendix = body.querySelector(':scope > [data-checkpoint]');
    const end = appendix?.getBoundingClientRect().top ?? bounds.bottom;
    const intervals = visuals.map((visual) => {
      const box = visual.getBoundingClientRect();
      return [Math.max(bounds.top, box.top), Math.min(end, box.bottom)];
    }).sort(([topA], [topB]) => topA - topB);
    // Images side by side occupy the same vertical space. Count that space once.
    let visualHeight = 0;
    let coveredTo = bounds.top;
    for (const [top, bottom] of intervals) {
      visualHeight += Math.max(0, bottom - Math.max(top, coveredTo));
      coveredTo = Math.max(coveredTo, bottom);
    }
    return { bodyHeight: end - bounds.top, visualHeight };
  });
  const share = visualHeight / bodyHeight;
  const report = `${width}px ${theme} ${label}: ${(share * 100).toFixed(1)}% (${Math.round(visualHeight)} / ${Math.round(bodyHeight)}px)`;
  console.log(`絵の高さ ${report}`);
  assert.ok(share >= 0.30, report);
}

async function checkMovementLessons(browser, site, width) {
  const slugs = [
    '05-custom-gravity', '06-complex-gravity', '07-moving-the-ground', '08-climbing',
    '09-swimming', '10-reactive-environment', '11-rolling',
  ];
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  try {
    for (const [index, slug] of slugs.entries()) {
      await check(`${width}px Movement ${slug} fits with screenshots loaded`, async () => {
        const response = await page.goto(`${site.url}unity/movement/${slug}/`);
        assert.equal(response?.status(), 200);
        const images = await page.locator('main .sl-markdown-content img').evaluateAll(async (elements) =>
          Promise.all(elements.map(async (image) => {
            image.loading = 'eager';
            await image.decode();
            return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : ''));
          })));
        assert.ok(images.length >= 3 && images.length <= 4);
        assert.ok(images.every(Boolean));
        await noOverflow(page, slug);
        if (index >= slugs.indexOf('08-climbing')) {
          const sidebar = page.locator(`#starlight__sidebar a[aria-current="page"][href$="/${slug}/"]`);
          assert.equal(await sidebar.count(), 1);
          if (slugs[index + 1]) {
            assert.equal(await page.locator(`a[rel="next"][href$="/${slugs[index + 1]}/"]`).count(), 1);
          }
        }
      });
    }
  } finally {
    await page.close();
  }
}

async function checkObjectManagementLessons(browser, site, width) {
  const slugs = [
    '', '01-persisting-objects', '02-object-variety', '03-reusing-objects', '04-multiple-scenes',
    '05-spawn-zones', '06-more-game-state', '07-configuring-shapes', '08-more-factories',
    '09-shape-behavior', '10-satellites', '11-lifecycle', '12-more-complex-levels',
  ];
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    for (const [index, slug] of slugs.entries()) {
      await check(`${width}px Object Management ${slug || 'overview'} fits with screenshots loaded`, async () => {
        const suffix = slug ? slug + '/' : '';
        const response = await page.goto(`${site.url}unity/object-management/${suffix}`);
        assert.equal(response?.status(), 200);
        const images = await page.locator('main .sl-markdown-content img').evaluateAll(async (elements) =>
          Promise.all(elements.map(async (image) => {
            image.loading = 'eager';
            await image.decode();
            return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : ''));
          })));
        if (slug) {
          assert.ok(images.length >= 3 && images.length <= 4);
          assert.ok(images.every(Boolean));
        }
        await noOverflow(page, slug || 'Object Management overview');
        const sidebar = page.locator('#starlight__sidebar a[aria-current="page"]');
        assert.equal(await sidebar.count(), 1);
        assert.equal(await sidebar.getAttribute('href'), new URL(response.url()).pathname);
        const previous = index === 0 ? 'movement/11-rolling/'
          : slugs[index - 1] ? `object-management/${slugs[index - 1]}/` : 'object-management/';
        assert.equal(await page.locator(`a[rel="prev"][href$="/unity/${previous}"]`).count(), 1);
        if (slugs[index + 1]) {
          assert.equal(await page.locator(`a[rel="next"][href$="/${slugs[index + 1]}/"]`).count(), 1);
        } else if (index === slugs.length - 1) {
          const next = page.locator('main .sl-markdown-content').getByRole('link', {
            name: 'Procedural Meshes シリーズ',
            exact: true,
          });
          assert.equal(await next.count(), 1);
          assert.equal(await next.evaluate((link) => new URL(link.href).pathname),
            new URL('unity/procedural-meshes/', site.url).pathname);
        }
        if (!slug) {
          const links = await page.locator('main .sl-markdown-content table tbody a').evaluateAll((items) =>
            items.map((link) => new URL(link.href).pathname.split('/').at(-2)));
          assert.deepEqual(links, slugs.slice(1));
        }
        assert.deepEqual(errors, []);
      });
    }
  } finally {
    await page.close();
  }
}

async function checkProceduralMeshesLessons(browser, site, width, theme) {
  const slugs = ['', ...proceduralMeshSlugs];
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await check(`${width}px ${theme} Unity overview shows all ${proceduralMeshSlugs.length} mesh lessons`, async () => {
      const response = await page.goto(`${site.url}unity/`);
      assert.equal(response?.status(), 200);
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      const card = page.locator('[data-map-lesson="unity/procedural-meshes"]');
      assert.deepEqual(JSON.parse(await card.getAttribute('data-map-members') ?? 'null'),
        proceduralMeshSlugs.map((slug) => `unity/procedural-meshes/${slug}`));
      const progress = card.locator('[data-map-progress]');
      await progress.waitFor({ state: 'visible' });
      assert.match(await progress.innerText(), new RegExp(`^0 / ${proceduralMeshSlugs.length} 回済$`));
      const preview = card.locator('img');
      await preview.scrollIntoViewIfNeeded();
      assert.match(await preview.evaluate(async (image) => {
        await image.decode();
        return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : ''));
      }), /正二十面体/);
      await checkMeshDiagrams(page, 'Unity overview', theme);
      await checkVisualHeight(page, width, theme, 'Unity overview');
      await screenshot(page, `${width}-${theme}-unity-overview`);
      await card.evaluate((entry) => {
        const completed = Object.fromEntries(JSON.parse(entry.dataset.mapMembers).map((id) => [id, true]));
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: completed }));
        window.dispatchEvent(new Event('cslearn:progress'));
      });
      assert.equal(await progress.innerText(), `${proceduralMeshSlugs.length} / ${proceduralMeshSlugs.length} 回済`);
      assert.equal(await card.locator('[data-lesson-status]').innerText(), '済');
      await page.evaluate(() => localStorage.removeItem('cslearn:v1'));
      await card.locator('a').click();
      assert.equal(page.url(), `${site.url}unity/procedural-meshes/`);
      assert.deepEqual(errors, []);
    });
    for (const [index, slug] of slugs.entries()) {
      await check(`${width}px ${theme} Procedural Meshes ${slug || 'overview'} loads and diagrams advance`, async () => {
        const suffix = slug ? slug + '/' : '';
        const response = await page.goto(`${site.url}unity/procedural-meshes/${suffix}`);
        assert.equal(response?.status(), 200);
        const images = await page.locator('main .sl-markdown-content img').evaluateAll(async (elements) =>
          Promise.all(elements.map(async (image) => {
            image.loading = 'eager';
            await image.decode();
            return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : ''));
          })));
        if (slug) assert.ok(images.length >= 3 && images.length <= 4);
        assert.ok(images.every(Boolean));
        await checkMeshDiagrams(page, slug || 'overview', theme);
        if (finalMeshSlugs.includes(slug)) {
          const plates = page.locator('main [data-mesh-plate]');
          assert.ok(await plates.count() > 0);
          assert.ok(await plates.evaluateAll((items) => items.every((svg) =>
            svg.getBoundingClientRect().height > 0 && svg.getAttribute('aria-label')?.trim())));
        }
        if (!slug || finalMeshSlugs.includes(slug)) {
          await checkVisualHeight(page, width, theme, slug || 'Procedural Meshes overview');
        }
        const sidebar = page.locator('#starlight__sidebar a[aria-current="page"]');
        assert.equal(await sidebar.count(), 1);
        assert.equal(await sidebar.getAttribute('href'), new URL(response.url()).pathname);
        const previous = index === 0 ? 'object-management/12-more-complex-levels/'
          : slugs[index - 1] ? `procedural-meshes/${slugs[index - 1]}/` : 'procedural-meshes/';
        assert.equal(await page.locator(`a[rel="prev"][href$="/unity/${previous}"]`).count(), 1);
        if (slugs[index + 1]) {
          assert.equal(await page.locator(`a[rel="next"][href$="/${slugs[index + 1]}/"]`).count(), 1);
        }
        if (!slug) {
          const links = await page.locator('main .sl-markdown-content table tbody a').evaluateAll((items) =>
            items.map((link) => new URL(link.href).pathname.split('/').at(-2)));
          assert.deepEqual(links, slugs.slice(1));
          const mapToggle = page.getByText('各回の完成写真と進み具合を見る', { exact: true });
          await mapToggle.click();
          const map = page.locator('main [data-lesson-map]');
          await map.waitFor({ state: 'hidden' });
          await mapToggle.click();
          await map.waitFor({ state: 'visible' });
          const lessonMap = page.locator('main [data-lesson-map] [data-map-lesson]');
          assert.deepEqual(await lessonMap.evaluateAll((items) => items.map((item) => item.getAttribute('data-map-lesson'))),
            proceduralMeshSlugs.map((lesson) => `unity/procedural-meshes/${lesson}`));
          assert.deepEqual(await lessonMap.locator('img').evaluateAll(async (images) => {
            await Promise.all(images.map((image) => {
              image.loading = 'eager';
              return image.decode();
            }));
            return images.map((image) => Boolean((image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : ''))));
          }), proceduralMeshSlugs.map(() => true));
          await noOverflow(page, 'Procedural Meshes lesson map');
        }
        await noOverflow(page, slug || 'Procedural Meshes overview');
        await screenshot(page, `${width}-${theme}-procedural-meshes-${slug || 'overview'}`);
        assert.deepEqual(errors, []);
      });
    }
  } finally {
    await context.close();
  }
}

async function checkPseudorandomNoiseLessons(browser, site, width, theme) {
  const slugs = ['', ...pseudorandomNoiseSlugs];
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await check(`${width}px ${theme} Unity overview includes all ${pseudorandomNoiseSlugs.length} noise lessons`, async () => {
      await page.goto(`${site.url}unity/`);
      const card = page.locator('[data-map-lesson="unity/pseudorandom-noise"]');
      assert.deepEqual(JSON.parse(await card.getAttribute('data-map-members') ?? 'null'),
        pseudorandomNoiseSlugs.map((slug) => `unity/pseudorandom-noise/${slug}`));
      const progress = card.locator('[data-map-progress]');
      await progress.waitFor({ state: 'visible' });
      assert.equal(await progress.innerText(), `0 / ${pseudorandomNoiseSlugs.length} 回済`);
      const preview = card.locator('img');
      await preview.scrollIntoViewIfNeeded();
      assert.match(await preview.evaluate(async (image) => { await image.decode(); return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : '')); }), /起伏/);
      await noOverflow(page, 'Unity overview with noise series');
      await card.evaluate((entry) => {
        const completed = Object.fromEntries(JSON.parse(entry.dataset.mapMembers).map((id) => [id, true]));
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: completed }));
        window.dispatchEvent(new Event('cslearn:progress'));
      });
      assert.equal(await progress.innerText(), `${pseudorandomNoiseSlugs.length} / ${pseudorandomNoiseSlugs.length} 回済`);
      assert.equal(await card.locator('[data-lesson-status]').innerText(), '済');
      await page.evaluate(() => localStorage.removeItem('cslearn:v1'));
      await card.locator('a').click();
      assert.equal(page.url(), `${site.url}unity/pseudorandom-noise/`);
    });
    for (const [index, slug] of slugs.entries()) {
      await check(`${width}px ${theme} Pseudorandom Noise ${slug || 'overview'} loads and diagrams work`, async () => {
        const response = await page.goto(`${site.url}unity/pseudorandom-noise/${slug ? slug + '/' : ''}`);
        assert.equal(response?.status(), 200);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        const images = await page.locator('main .sl-markdown-content img').evaluateAll(async (items) =>
          Promise.all(items.map(async (image) => { image.loading = 'eager'; await image.decode(); return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : '')); })));
        if (slug) assert.ok(images.length >= 3 && images.length <= 4);
        assert.ok(images.every(Boolean));
        const diagrams = page.locator('main cs-learn-viz');
        for (const diagram of await diagrams.all()) {
          await diagram.scrollIntoViewIfNeeded();
          await diagram.locator('.viz-stage svg, .viz-stage canvas, .viz-stage .step-diagram').first().waitFor({ state: 'visible' });
          const note = diagram.locator('.viz-note');
          const next = diagram.getByRole('button', { name: '次の段階へ', exact: true });
          if (await next.count()) {
            const first = await note.innerText();
            while (await next.isEnabled()) {
              const before = await note.innerText();
              await next.press('Enter');
              assert.notEqual(await note.innerText(), before);
              await noOverflow(page, `${slug} diagram`);
            }
            await diagram.getByRole('button', { name: '最初から', exact: true }).click();
            assert.equal(await note.innerText(), first);
          }
        }
        assert.ok(await page.locator('main .viz-figure').count() > 0);
        const sidebar = page.locator('#starlight__sidebar a[aria-current="page"]');
        assert.equal(await sidebar.count(), 1);
        assert.equal(await sidebar.getAttribute('href'), new URL(response.url()).pathname);
        const previous = index === 0 ? 'procedural-meshes/10-icosphere/'
          : `pseudorandom-noise/${slugs[index - 1] ? slugs[index - 1] + '/' : ''}`;
        assert.equal(await page.locator(`a[rel="prev"][href$="/unity/${previous}"]`).count(), 1);
        if (slugs[index + 1]) assert.equal(await page.locator(`a[rel="next"][href$="/${slugs[index + 1]}/"]`).count(), 1);
        if (!slug) {
          assert.deepEqual(await page.locator('main [data-lesson-map] [data-map-lesson]').evaluateAll((items) =>
            items.map((item) => item.getAttribute('data-map-lesson'))),
          pseudorandomNoiseSlugs.map((lesson) => `unity/pseudorandom-noise/${lesson}`));
        }
        await screenshot(page, `${width}-${theme}-pseudorandom-noise-${slug || 'overview'}`);
        assert.deepEqual(errors, []);
      });
    }
  } finally {
    await context.close();
  }
}

async function checkMissingSemester(browser, site, width, theme) {
  const lessons = ['01-shell', '02-command-line-environment', '03-data-wrangling', '04-development-environment', '05-vim',
    '06-debugging-profiling', '07-version-control', '08-shipping-code', '09-security', '10-code-quality',
    '11-agentic-coding', '12-beyond-code'];
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // 図の中の箱が、枠からはみ出したり隣の箱と重なったりしていないかを調べます。
  const layoutProblems = (diagram) => diagram.locator('.viz-stage').evaluate((stage) => {
    const problems = [];
    const stageBox = stage.getBoundingClientRect();
    for (const node of stage.querySelectorAll('.msv *')) {
      if (!node.checkVisibility()) continue;
      const box = node.getBoundingClientRect();
      if (box.right > stageBox.right + 1 || box.left < stageBox.left - 1) problems.push(`outside: ${node.className || node.tagName}`);
      if (node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).overflowX !== 'visible') problems.push(`scroll: ${node.className}`);
    }
    for (const group of stage.querySelectorAll('.msv-row, .msv-stages, .msv-states, .msv-fields, .msv-route, .msv-shelves, .msv-chips, .msv-graph, .msv-graph > li, .msv-hex, .msv-turns')) {
      const children = [...group.children].filter((child) => child.checkVisibility() && getComputedStyle(child).visibility !== 'hidden')
        .map((child) => child.getBoundingClientRect());
      for (let a = 0; a < children.length; a++) {
        for (let b = a + 1; b < children.length; b++) {
          const [p, q] = [children[a], children[b]];
          const overlap = Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1;
          if (overlap) problems.push(`overlap in ${group.className}`);
        }
      }
    }
    return problems;
  });
  try {
    await check(`${width}px ${theme} top page lists Missing Semester among the optional paths`, async () => {
      await page.goto(site.url);
      await page.getByRole('button', { name: '実践・応用' }).click();
      const group = page.locator('[data-path-map] .path-map-group:visible');
      assert.equal(await group.count(), 1);
      assert.equal(await group.locator('a[href$="/missing-semester/"]:visible').count(), 1);
      await noOverflow(page, 'top page');
    });
    for (const slug of ['', ...lessons]) {
      await check(`${width}px ${theme} Missing Semester ${slug || 'overview'} shows recorded sessions and diagrams`, async () => {
        const response = await page.goto(`${site.url}missing-semester/${slug ? slug + '/' : ''}`);
        assert.equal(response?.status(), 200);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        assert.ok(await page.locator('main [data-shell-session]').count() >= 1);
        if (!slug) {
          for (const lesson of lessons) assert.equal(await page.locator(`[data-map-lesson="missing-semester/${lesson}"]`).count(), 1);
        }
        if (slug === '03-data-wrangling') {
          const targets = await page.locator('main .sl-markdown-content a').evaluateAll((links) => links.map((link) => link.href));
          assert.ok(targets.some((href) => new URL(href).pathname.endsWith('/missing-semester/04-development-environment/')));
        }
        if (slug === '06-debugging-profiling') {
          const targets = await page.locator('main .sl-markdown-content a').evaluateAll((links) => links.map((link) => link.href));
          assert.ok(targets.some((href) => new URL(href).pathname.endsWith('/missing-semester/07-version-control/')));
        }
        if (slug === '09-security') {
          const targets = await page.locator('main .sl-markdown-content a').evaluateAll((links) => links.map((link) => link.href));
          assert.ok(targets.some((href) => new URL(href).pathname.endsWith('/missing-semester/10-code-quality/')));
        }
        if (slug === '12-beyond-code') {
          // 本文の「概要」へのリンクは ../ と書いているので、ブラウザが解決した先で確かめます。
          const targets = await page.locator('main .sl-markdown-content a').evaluateAll((links) => links.map((link) => link.href));
          assert.ok(targets.some((href) => new URL(href).pathname.endsWith('/missing-semester/')));
        }
        await noOverflow(page, `Missing Semester ${slug || 'overview'}`);
        const diagrams = page.locator('main cs-learn-viz:is([data-id="shell"], [data-id="devenv"], [data-id="vim"], [data-id="debugging"], [data-id="git"], [data-id="shipping"], [data-id="security"], [data-id="quality"], [data-id="agents"], '
          + '[data-id="beyond"])');
        assert.ok(await diagrams.count() >= 1);
        for (const diagram of await diagrams.all()) {
          await diagram.scrollIntoViewIfNeeded();
          await diagram.locator('.viz-stage .msv').waitFor({ state: 'visible' });
          assert.equal(await diagram.locator('.viz-player').getAttribute('data-viz-theme'), theme);
          const note = diagram.locator('.viz-note');
          assert.equal(await note.getAttribute('aria-live'), 'polite');
          const first = await note.innerText();
          assert.ok(first.trim().length > 0);
          assert.deepEqual(await layoutProblems(diagram), []);
          const next = diagram.getByRole('button', { name: '次の段階へ', exact: true });
          let steps = 1;
          while (await next.isEnabled()) {
            const before = await note.innerText();
            const stage = await diagram.locator('.viz-stage').innerHTML();
            await next.press('Enter');
            assert.notEqual(await note.innerText(), before);
            assert.notEqual(await diagram.locator('.viz-stage').innerHTML(), stage);
            assert.deepEqual(await layoutProblems(diagram), [], `step ${++steps}`);
            await noOverflow(page, `Missing Semester ${slug || 'overview'} diagram step ${steps}`);
          }
          assert.ok(steps >= 3);
          await diagram.getByRole('button', { name: '最初から', exact: true }).click();
          assert.equal(await note.innerText(), first);
        }
        await screenshot(page, `${width}-${theme}-missing-semester-${slug || 'overview'}`);
        assert.deepEqual(errors, []);
      });
    }
  } finally {
    await context.close();
  }
}

async function checkGamePatterns(browser, site, width, theme) {
  const lessons = ['01-game-loop', '02-update-method', '03-double-buffer', '04-command', '05-state', '06-observer', '07-event-queue',
    '08-component', '09-type-object', '10-prototype', '11-subclass-sandbox', '12-bytecode',
    '13-flyweight', '14-object-pool', '15-data-locality', '16-dirty-flag', '17-spatial-partition',
    '18-singleton', '19-service-locator'];
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // 図の中の部品が、枠からはみ出したり、同じ並びの隣の部品と重なったりしていないかを調べます。
  const layoutProblems = (diagram) => diagram.locator('.viz-stage').evaluate((stage) => {
    const problems = [];
    const stageBox = stage.getBoundingClientRect();
    for (const node of stage.querySelectorAll('.gpv *')) {
      if (!node.checkVisibility()) continue;
      const box = node.getBoundingClientRect();
      if (box.right > stageBox.right + 1 || box.left < stageBox.left - 1) problems.push(`outside: ${node.className || node.tagName}`);
      if (node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).overflowX !== 'visible') problems.push(`scroll: ${node.className}`);
    }
    for (const group of stage.querySelectorAll('.gpv-row, .gpv-chips, .gpv-cells, .gpv-legend, .gpv-screen, .gpv-sky, .gpv-list')) {
      const children = [...group.children].filter((child) => child.checkVisibility() && getComputedStyle(child).visibility !== 'hidden')
        .map((child) => child.getBoundingClientRect());
      for (let a = 0; a < children.length; a++) {
        for (let b = a + 1; b < children.length; b++) {
          const [p, q] = [children[a], children[b]];
          const overlap = Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1;
          if (overlap) problems.push(`overlap in ${group.className}`);
        }
      }
    }
    return problems;
  });
  // 段階を最後まで進め、どの段階でも文と図が変わり、重なりとはみ出しがないことを確かめます。
  async function walk(diagram, label) {
    const note = diagram.locator('.viz-note');
    const first = await note.innerText();
    assert.ok(first.trim().length > 0);
    assert.deepEqual(await layoutProblems(diagram), [], label);
    const next = diagram.getByRole('button', { name: '次の段階へ', exact: true });
    let steps = 1;
    while (await next.isEnabled()) {
      const before = await note.innerText();
      const stage = await diagram.locator('.viz-stage').innerHTML();
      await next.press('Enter');
      assert.notEqual(await note.innerText(), before);
      assert.notEqual(await diagram.locator('.viz-stage').innerHTML(), stage);
      assert.deepEqual(await layoutProblems(diagram), [], `${label} step ${++steps}`);
      await noOverflow(page, `${label} step ${steps}`);
    }
    assert.ok(steps >= 3, label);
    await diagram.getByRole('button', { name: '最初から', exact: true }).click();
    assert.equal(await note.innerText(), first);
    return steps;
  }
  try {
    await check(`${width}px ${theme} top page lists the game patterns among the optional paths`, async () => {
      await page.goto(site.url);
      await page.getByRole('button', { name: 'Unity・ゲーム' }).click();
      const group = page.locator('[data-path-map] .path-map-group:visible');
      assert.equal(await group.count(), 1);
      assert.equal(await group.locator('a[href$="/game-patterns/"]:visible').count(), 1);
      await noOverflow(page, 'top page');
    });
    for (const slug of ['', ...lessons]) {
      await check(`${width}px ${theme} game patterns ${slug || 'overview'} shows diagrams that advance and react to sliders`, async () => {
        const response = await page.goto(`${site.url}game-patterns/${slug ? slug + '/' : ''}`);
        assert.equal(response?.status(), 200);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        if (!slug) {
          for (const lesson of lessons) assert.equal(await page.locator(`[data-map-lesson="game-patterns/${lesson}"]`).count(), 1);
        } else {
          // 各回は、Unity の画面(第1回と第5回は 2 枚、ほかは 1 枚)と、参考書の注記を持つ。
          // 画像はビルドで /_astro/ に移るので、Game ビューを写した alt で選びます。
          const shots = page.locator('main .sl-markdown-content img[alt*="Game ビュー"]');
          assert.equal(await shots.count(), slug === '01-game-loop' || slug === '05-state' ? 2 : 1);
          for (const shot of await shots.all()) {
            await shot.scrollIntoViewIfNeeded();
            assert.ok(await shot.evaluate(async (image) => { image.loading = 'eager'; await image.decode(); return image.naturalWidth > 0; }));
          }
          assert.equal(await page.locator('main .sl-markdown-content a[href="https://gameprogrammingpatterns.com/' + slug.slice(3) + '.html"]').count() >= 1, true);
        }
        if (slug === '19-service-locator') {
          // 本文の「概要」へのリンクは ../ と書いているので、ブラウザが解決した先で確かめます。
          const targets = await page.locator('main .sl-markdown-content a').evaluateAll((links) => links.map((link) => link.href));
          assert.ok(targets.some((href) => new URL(href).pathname.endsWith('/game-patterns/')));
        }
        await noOverflow(page, `game patterns ${slug || 'overview'}`);
        const diagrams = page.locator('main cs-learn-viz:is([data-id="game-loop"], [data-id="update-method"], [data-id="double-buffer"], '
          + '[data-id="command"], [data-id="state"], [data-id="observer"], [data-id="event-queue"], '
          + '[data-id="component"], [data-id="type-object"], [data-id="prototype"], [data-id="subclass-sandbox"], [data-id="bytecode"], '
          + '[data-id="flyweight"], [data-id="object-pool"], [data-id="data-locality"], [data-id="dirty-flag"], [data-id="spatial-partition"], '
          + '[data-id="singleton"], [data-id="service-locator"])');
        assert.ok(await diagrams.count() >= (slug ? 3 : 1));
        let index = 0;
        for (const diagram of await diagrams.all()) {
          const label = `game patterns ${slug || 'overview'} diagram ${++index}`;
          await diagram.scrollIntoViewIfNeeded();
          await diagram.locator('.viz-stage .gpv').waitFor({ state: 'visible' });
          assert.equal(await diagram.locator('.viz-player').getAttribute('data-viz-theme'), theme);
          assert.equal(await diagram.locator('.viz-note').getAttribute('aria-live'), 'polite');
          await walk(diagram, label);
          const sliders = diagram.locator('input[type="range"]');
          for (const slider of await sliders.all()) {
            const { min, max, value, step } = await slider.evaluate((input) => ({
              min: Number(input.min), max: Number(input.max), value: Number(input.value), step: Number(input.step) }));
            for (const target of [min, max, value === min ? min + step : value]) {
              await diagram.getByRole('button', { name: '次の段階へ', exact: true }).press('Enter');
              const before = await diagram.locator('.viz-note').innerText();
              await slider.fill(String(target));
              // つまみを動かすと、文と図は最初の段階から作り直される。
              assert.equal(await diagram.getByRole('button', { name: '前の段階へ', exact: true }).isEnabled(), false, label);
              if (target !== value) assert.notEqual(await diagram.locator('.viz-note').innerText(), before, label);
              await walk(diagram, `${label} slider ${target}`);
            }
            await slider.fill(String(value));
          }
        }
        await screenshot(page, `${width}-${theme}-game-patterns-${slug || 'overview'}`);
        assert.deepEqual(errors, []);
      });
    }
  } finally {
    await context.close();
  }
}

async function checkUnitySeries(browser, site, width, theme, series) {
  const { directory, label, lessons, previous, previewAlt, checkSliders } = series;
  const path = `unity/${directory}`;
  const slugs = ['', ...lessons];
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await check(`${width}px ${theme} Unity overview includes all ${lessons.length} ${label} lessons`, async () => {
      await page.goto(`${site.url}unity/`);
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      const overviewImages = await page.locator('main .sl-markdown-content img').evaluateAll(async (items) =>
        Promise.all(items.map(async (image) => { image.loading = 'eager'; await image.decode(); return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : '')); })));
      assert.ok(overviewImages.length > 0 && overviewImages.every(Boolean));
      const card = page.locator(`[data-map-lesson="${path}"]`);
      assert.deepEqual(JSON.parse(await card.getAttribute('data-map-members') ?? 'null'),
        lessons.map((slug) => `${path}/${slug}`));
      const progress = card.locator('[data-map-progress]');
      await progress.waitFor({ state: 'visible' });
      assert.equal(await progress.innerText(), `0 / ${lessons.length} 回済`);
      const preview = card.locator('img');
      await preview.scrollIntoViewIfNeeded();
      assert.match(await preview.evaluate(async (image) => { await image.decode(); return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : '')); }), previewAlt);
      await noOverflow(page, `Unity overview with ${label}`);
      for (const diagram of await page.locator('main cs-learn-viz').all()) {
        await diagram.scrollIntoViewIfNeeded();
        await diagram.locator('.viz-stage svg, .viz-stage canvas, .viz-stage .step-diagram').first().waitFor({ state: 'visible' });
        const next = diagram.getByRole('button', { name: '次の段階へ', exact: true });
        if (await next.count() && await next.isEnabled()) {
          const note = diagram.locator('.viz-note');
          const before = await note.innerText();
          await next.press('Enter');
          assert.notEqual(await note.innerText(), before);
          await diagram.getByRole('button', { name: '最初から', exact: true }).click();
        }
      }
      await screenshot(page, `${width}-${theme}-unity-overview-${directory}`);
      await card.evaluate((entry) => {
        const completed = Object.fromEntries(JSON.parse(entry.dataset.mapMembers).map((id) => [id, true]));
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: completed }));
        window.dispatchEvent(new Event('cslearn:progress'));
      });
      assert.equal(await progress.innerText(), `${lessons.length} / ${lessons.length} 回済`);
      assert.equal(await card.locator('[data-lesson-status]').innerText(), '済');
      await page.evaluate(() => localStorage.removeItem('cslearn:v1'));
      await card.locator('a').click();
      assert.equal(page.url(), `${site.url}${path}/`);
    });
    for (const [index, slug] of slugs.entries()) {
      await check(`${width}px ${theme} ${label} ${slug || 'overview'} loads and diagrams work`, async () => {
        const response = await page.goto(`${site.url}${path}/${slug ? slug + '/' : ''}`);
        assert.equal(response?.status(), 200);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        const images = await page.locator('main .sl-markdown-content img').evaluateAll(async (items) =>
          Promise.all(items.map(async (image) => { image.loading = 'eager'; await image.decode(); return (image.alt.trim() || (image.classList.contains('lesson-preview') ? image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '' : '')); })));
        if (slug) assert.ok(images.length >= 3 && images.length <= 4);
        assert.ok(images.every(Boolean));
        const diagrams = page.locator('main cs-learn-viz');
        assert.ok(await diagrams.count() > 0, `${path}/${slug} has an interactive diagram`);
        await noOverflow(page, `${label} ${slug || 'overview'}`);
        for (const diagram of await diagrams.all()) {
          await diagram.scrollIntoViewIfNeeded();
          await diagram.locator('.viz-stage svg, .viz-stage canvas, .viz-stage .step-diagram').first().waitFor({ state: 'visible' });
          const note = diagram.locator('.viz-note');
          const checkLabels = async () => {
            const outside = await diagram.locator('.viz-stage svg').evaluateAll((figures) =>
              figures.flatMap((figure) => {
                const view = figure.getBoundingClientRect();
                return [...figure.querySelectorAll('text')].filter((label) => {
                  const text = label.getBoundingClientRect();
                  return text.left < view.left - 1 || text.right > view.right + 1 ||
                    text.top < view.top - 1 || text.bottom > view.bottom + 1;
                }).map((label) => label.textContent);
              }));
            assert.deepEqual(outside, [], `はみ出した図解のラベル (${slug})`);
          };
          await checkLabels();
          for (const slider of checkSliders ? await diagram.getByRole('slider').all() : []) {
            const stage = diagram.locator('.viz-stage');
            const before = await stage.innerHTML();
            const value = await slider.inputValue();
            const direction = value === await slider.getAttribute('max') ? 'ArrowLeft' : 'ArrowRight';
            await slider.press(direction);
            assert.notEqual(await slider.inputValue(), value);
            assert.notEqual(await stage.innerHTML(), before);
            await slider.fill(value);
            await noOverflow(page, `${slug} slider`);
            await checkLabels();
          }
          const next = diagram.getByRole('button', { name: '次の段階へ', exact: true });
          if (await next.count()) {
            const first = await note.innerText();
            while (await next.isEnabled()) {
              const before = await note.innerText();
              await next.press('Enter');
              assert.notEqual(await note.innerText(), before);
              await noOverflow(page, `${slug} diagram`);
              await checkLabels();
            }
            await diagram.getByRole('button', { name: '最初から', exact: true }).click();
            assert.equal(await note.innerText(), first);
          }
        }
        assert.ok(await page.locator('main .viz-figure').count() > 0);
        const sidebar = page.locator('#starlight__sidebar a[aria-current="page"]');
        assert.equal(await sidebar.count(), 1);
        assert.equal(await sidebar.getAttribute('href'), new URL(response.url()).pathname);
        const previousPage = index === 0 ? previous
          : `${directory}/${slugs[index - 1] ? slugs[index - 1] + '/' : ''}`;
        assert.equal(await page.locator(`a[rel="prev"][href$="/unity/${previousPage}"]`).count(), 1);
        if (slugs[index + 1]) assert.equal(await page.locator(`a[rel="next"][href$="/${slugs[index + 1]}/"]`).count(), 1);
        if (slug) {
          assert.equal(await page.locator(`[data-page-progress="${path}/${slug}"][data-column="unity"]`).count(), 1);
          assert.equal(await page.locator('[data-checkpoint]').count(), 1);
        }
        if (!slug) {
          assert.deepEqual(await page.locator('main [data-lesson-map] [data-map-lesson]').evaluateAll((items) =>
            items.map((item) => item.getAttribute('data-map-lesson'))),
          lessons.map((lesson) => `${path}/${lesson}`));
        }
        await screenshot(page, `${width}-${theme}-${directory}-${slug || 'overview'}`);
        assert.deepEqual(errors, []);
      });
    }
  } finally {
    await context.close();
  }
}

async function noTicket(page) {
  assert.equal(await page.locator('[data-return-ticket]:visible').count(), 0);
}

// The lines that lead a course reader on, as the "ここまでの整理" box shows them.
const tierLines = [
  { id: 'get-started/07-type-conversion', text: /アソシエイトコースの次: 制御フローと構造化「条件分岐 if」$/, href: '/control-flow/01-if/' },
  { id: 'async-and-resources/03-async-streams-and-cancellation', text: /アソシエイトコースの次: 道具の回「第4週 .+」$/, href: '/course/week4/' },
  { id: 'course/week4', text: /アソシエイトコースで読んでいる人は、次は第6週 .+へ。$/, href: '/course/week6/' },
  { id: 'practice/03-kakeibo', text: /アソシエイトコースの次: プロフェッショナルコース$/, href: '/professional/' },
  { id: 'design-lab/08-project', text: /プロフェッショナルコースの次: エキスパートコース$/, href: '/expert/' },
  { id: 'course/week7', text: /エキスパートコースで読んでいる人は、次は発展「.+」へ。$/, href: '/advanced/01-span/' },
];

// The Unity courses (optional), read from the content files: every series end but the very last
// names the next series by its own name and its first lesson, or else the next Unity course.
const unityTiers = tiers.filter((tier) => tierFamily(tier) === 'unity');
const { unityLines, lastUnityPage } = (() => {
  const entries = loadEntries();
  const columns = buildProgressColumns(entries, ({ id }) => id);
  const title = new Map(entries.map(({ id, data }) => [id, data.title]));
  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const lines = unityTiers.flatMap((tier, tierIndex) => tier.steps.flatMap((step, index) => {
    const end = stepPages(step, columns).at(-1).id;
    const following = tier.steps[index + 1];
    if (following) {
      const first = stepPages(following, columns)[0].id;
      const label = `${seriesName(title.get(following.path))}「${title.get(first)}」`;
      return [{ id: end, text: new RegExp(`${escape(tier.title)}の次: ${escape(label)}$`), href: `/${first}/` }];
    }
    const nextTier = unityTiers[tierIndex + 1];
    return nextTier ? [{ id: end, text: new RegExp(`${escape(tier.title)}の次: ${escape(nextTier.title)}$`), href: `/${nextTier.slug}/` }] : [];
  }));
  return { unityLines: lines, lastUnityPage: stepPages(unityTiers.at(-1).steps.at(-1), columns).at(-1).id };
})();

/**
 * Each link gets its own spot of at least 48 × 48px: no two boxes overlap, and a touch near the
 * top or bottom edge of a box lands on that link and not a neighbour (Issue #128 PR 5 review).
 * @param {import('playwright').Locator} links
 */
async function ownTargets(links, label) {
  const count = await links.count();
  assert.ok(count > 0, `${label}: no links`);
  const boxes = [];
  for (let index = 0; index < count; index += 1) {
    const found = await links.nth(index).evaluate((element) => {
      // In the middle of the screen, away from the bar fixed at the top.
      element.scrollIntoView({ block: 'center', behavior: 'instant' });
      const box = element.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const hit = (y) => document.elementFromPoint(x, y)?.closest('a') === element;
      return { box: { left: box.left, top: box.top + scrollY, width: box.width, height: box.height },
        top: hit(box.top + 3), bottom: hit(box.bottom - 3), text: element.textContent.trim() };
    });
    assert.ok(found.box.width >= 48 && found.box.height >= 48, `${label} 「${found.text}」 ${found.box.width} x ${found.box.height}`);
    assert.ok(found.top && found.bottom, `${label} 「${found.text}」: a touch near its edge lands elsewhere`);
    boxes.push(found);
  }
  for (const [index, a] of boxes.entries()) {
    for (const b of boxes.slice(index + 1)) {
      const x = Math.min(a.box.left + a.box.width, b.box.left + b.box.width) - Math.max(a.box.left, b.box.left);
      const y = Math.min(a.box.top + a.box.height, b.box.top + b.box.height) - Math.max(a.box.top, b.box.top);
      assert.ok(x <= 0.5 || y <= 0.5, `${label}: 「${a.text}」 and 「${b.text}」 overlap by ${x.toFixed(1)} x ${y.toFixed(1)}px`);
    }
  }
}

/** The course entrances whose notes at the end list links in running text. */
const entranceSlugs = ['associate', 'professional', 'expert', ...unityTiers.map(({ slug }) => slug)];

async function checkTierGuidance(browser, site, width, theme) {
  const prefix = `${width}-${theme}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const open = async (id, { fresh = false } = {}) => {
    await page.goto(`${site.url}${id}/`, { waitUntil: 'networkidle' });
    if (fresh) {
      await page.evaluate(() => sessionStorage.clear());
      await page.reload({ waitUntil: 'networkidle' });
    }
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
  };
  try {
    await check(`${prefix} a lesson opened from a course entrance offers the way back to the course`, async () => {
      await open('associate', { fresh: true });
      await noTicket(page);
      await page.locator('[data-tier-status] [data-tier-next]').click();
      await page.waitForURL((url) => url.pathname.endsWith('/get-started/01-what-is-csharp/'));
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
      assert.equal((await page.locator('[data-return-label]').innerText()).trim(), 'アソシエイトコース');
      assert.equal(await page.locator('[data-return-link]').getAttribute('title'), 'アソシエイトコースの続きに戻る');
      assert.match(await page.locator('[data-return-link]').innerText(), /続きに戻る/);
      const box = await page.locator('[data-return-link]').boundingBox();
      assert.ok(box.height >= 48, `return ticket ${box.height}px`);
      await screenshot(page, `${prefix}-tier-return-ticket`);
      await page.locator('[data-return-link]').click();
      await page.waitForURL((url) => url.pathname.endsWith('/associate/'));
      await noTicket(page);
    });
    await check(`${prefix} a lesson opened from the sidebar has no return ticket`, async () => {
      await open('associate', { fresh: true });
      if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
      const target = '/get-started/01-what-is-csharp/';
      const link = page.locator(`#starlight__sidebar a[href$="${target}"]`).first();
      if (!await link.isVisible()) {
        await page.locator(`#starlight__sidebar details:not([open]):has(a[href$="${target}"])`).locator('summary').first().click();
      }
      await link.click();
      await page.waitForURL((url) => url.pathname.endsWith(target));
      await page.waitForLoadState('networkidle');
      await noTicket(page);
    });
    await check(`${prefix} a lesson opened from a Unity course entrance offers the way back to that course`, async () => {
      for (const tier of unityTiers) {
        await open(tier.slug, { fresh: true });
        await noTicket(page);
        assert.equal((await page.locator('[data-tier-optional]').innerText()).trim(), '任意のコースです。C# の3コースの修了には数えません。');
        const resume = page.locator('[data-tier-status] [data-tier-next]');
        const target = new URL(await resume.getAttribute('href'), site.url).pathname;
        await resume.click();
        await page.waitForURL((url) => url.pathname === target);
        await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
        assert.equal((await page.locator('[data-return-label]').innerText()).trim(), tier.title);
        assert.equal(await page.locator('[data-return-link]').getAttribute('title'), `${tier.title}の続きに戻る`);
        const box = await page.locator('[data-return-link]').boundingBox();
        assert.ok(box.height >= 48 && box.width >= 48, `${tier.slug} return ticket ${box.width} x ${box.height}`);
        if (tier === unityTiers[0]) await screenshot(page, `${prefix}-unity-tier-return-ticket`);
        else await noOverflow(page, `${prefix} ${tier.slug} return ticket`);
        await page.locator('[data-return-link]').click();
        await page.waitForURL((url) => url.pathname.endsWith(`/${tier.slug}/`));
        await noTicket(page);
      }
    });
    await check(`${prefix} the Unity overview starts with one line to the three Unity courses`, async () => {
      await open('unity', { fresh: true });
      const line = page.locator('[data-unity-tiers-line]');
      assert.match(await line.innerText(), /3段で進む任意のコース/);
      assert.ok(await line.evaluate((element) => !element.previousElementSibling), 'the line comes first in the body');
      const links = line.locator('a');
      assert.deepEqual(await links.evaluateAll((items) => items.map((item) => new URL(item.href).pathname.split('/').filter(Boolean).at(-1))),
        unityTiers.map(({ slug }) => slug));
      await ownTargets(links, `${prefix} Unity overview line`);
      // A real tap just above the bottom edge of each link opens that link's course.
      for (const tier of unityTiers) {
        const link = line.locator(`a[href$="/${tier.slug}/"]`);
        await link.scrollIntoViewIfNeeded();
        const box = await link.boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height - 3);
        await page.waitForURL((url) => url.pathname.endsWith(`/${tier.slug}/`));
        await page.goBack({ waitUntil: 'networkidle' });
        await page.waitForURL((url) => url.pathname.endsWith('/unity/'));
      }
      await noOverflow(page, `${prefix} unity overview`);
    });
    await check(`${prefix} each link in the notes of a course entrance has its own 48px spot`, async () => {
      for (const slug of entranceSlugs) {
        await open(slug);
        const notes = page.locator('.sl-markdown-content .tier-links');
        assert.equal(await notes.count(), 1, `${slug} notes`);
        // The Unity courses fold away the C# that is new on the way; it opens with the keyboard.
        const folded = notes.locator('details');
        assert.equal(await folded.count(), slug.startsWith('unity-') ? 1 : 0, `${slug} folded notes`);
        if (await folded.count()) {
          assert.equal(await folded.getAttribute('open'), null, `${slug} starts folded`);
          const summary = folded.locator('summary');
          assert.ok((await summary.boundingBox()).height >= 48, `${slug} summary`);
          await summary.focus();
          await page.keyboard.press('Enter');
          await folded.locator('a').first().waitFor({ state: 'visible' });
        }
        await ownTargets(notes.locator('a'), `${prefix} ${slug} notes`);
        await noOverflow(page, `${prefix} ${slug} notes`);
      }
      await screenshot(page, `${prefix}-tier-notes-${entranceSlugs.at(-1)}`);
    });
    await check(`${prefix} the cards on a Unity course entrance say what each picture shows only once`, async () => {
      for (const slug of [...unityTiers.map(({ slug }) => slug), 'unity']) {
        await open(slug);
        const cards = await page.locator('.sl-markdown-content img.lesson-preview').evaluateAll((images) => images.map((image) => ({
          alt: image.getAttribute('alt'),
          outcome: image.closest('.lesson-body')?.querySelector('.lesson-outcome')?.textContent?.trim() ?? '',
        })));
        assert.ok(cards.length > 0, `${slug} cards`);
        for (const { alt, outcome } of cards) {
          if (outcome) assert.equal(alt, '', `${slug}: the picture repeats 「${outcome}」`);
          else assert.ok(alt?.trim(), `${slug}: a picture with no text after it needs alt text`);
        }
      }
    });
    assert.equal(unityLines.length, 14);
    for (const { id, text, href } of [...tierLines, ...unityLines]) {
      await check(`${prefix} ${id} tells course readers where to go next`, async () => {
        await open(id, { fresh: true });
        const lines = page.locator('[data-checkpoint] [data-tier-next-step]');
        assert.equal(await lines.count(), 1);
        const line = lines.first();
        await line.scrollIntoViewIfNeeded();
        assert.match((await line.innerText()).trim(), text);
        const link = line.locator('a');
        assert.ok((await link.getAttribute('href')).endsWith(href), `${id} → ${await link.getAttribute('href')}`);
        const box = await link.boundingBox();
        assert.ok(box.height >= 48 && box.width >= 48, `${id} link ${box.width} x ${box.height}`);
        await noOverflow(page, `${prefix} ${id}`);
        if (id === tierLines[0].id || id === 'course/week4') {
          await screenshot(page, `${prefix}-tier-line-${id.replaceAll('/', '-')}`);
        }
      });
    }
    await check(`${prefix} going on to the next step of the course is not a detour`, async () => {
      await open(tierLines[0].id, { fresh: true });
      await page.locator('[data-tier-next-step] a').click();
      await page.waitForURL((url) => url.pathname.endsWith(tierLines[0].href));
      await page.waitForLoadState('networkidle');
      await noTicket(page);
    });
    await check(`${prefix} going on to the next path keeps the way back to the course entrance`, async () => {
      await open('associate', { fresh: true });
      await page.evaluate(() => localStorage.setItem('cslearn:v1', JSON.stringify({ modules: Object.fromEntries(
        ['01-what-is-csharp', '02-setup', '03-hello-world', '04-variables-and-types', '05-strings', '06-operators']
          .map((name) => [`get-started/${name}`, true])) })));
      await page.reload({ waitUntil: 'networkidle' });
      await page.locator('[data-tier-status] [data-tier-next]').click();
      await page.waitForURL((url) => url.pathname.endsWith(`/${tierLines[0].id}/`));
      await page.locator('[data-tier-next-step] a').click();
      await page.waitForURL((url) => url.pathname.endsWith(tierLines[0].href));
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
      assert.equal((await page.locator('[data-return-label]').innerText()).trim(), 'アソシエイトコース');
      await page.evaluate(() => localStorage.removeItem('cslearn:v1'));
    });
    await check(`${prefix} lessons inside a path and the last page of the last course have no course line`, async () => {
      // The last two still show the box itself: only the course line is left out.
      for (const id of ['get-started/06-operators', 'simulation', 'course/week5', 'missing-semester/12-beyond-code',
        'unity/basics/01-game-objects-and-scripts', lastUnityPage]) {
        await open(id);
        assert.equal(await page.locator('[data-tier-next-step]').count(), 0, id);
      }
      assert.equal(await page.locator('[data-checkpoint]').count(), 1);
      await open('course/week5');
      assert.equal(await page.locator('[data-checkpoint]').count(), 1);
    });
    await check(`${prefix} course guidance reports no browser errors`, async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }
}

async function position(page) {
  return page.evaluate(() => {
    const headings = [...document.querySelectorAll('main h1[id], main h2[id], main h3[id], main h4[id]')];
    const heading = headings.filter((item) => item.getBoundingClientRect().top <= 1).at(-1);
    return { y: window.scrollY, heading: heading?.id, offset: heading?.getBoundingClientRect().top };
  });
}

async function settleVisibleEditors(page) {
  // Let the editors in view replace their textareas without scrolling the word back into view.
  await page.waitForFunction(() => [...document.querySelectorAll('learn-code')].every((code) => {
    // A run button can still be visible after its text area has left the viewport.
    const source = code.querySelector('[data-source]');
    if (source.hidden) return !!code.querySelector('[data-editor]:not([hidden]) .cm-content');
    const box = source.getBoundingClientRect();
    return !box.height || box.bottom <= 0 || box.top >= innerHeight;
  }));
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function returnTo(page, url, saved) {
  await page.locator('[data-return-link]').click();
  await page.waitForURL((current) => current.pathname === new URL(url).pathname);
  await page.locator('[data-return-marker]').waitFor({ state: 'visible' });
  await settleVisibleEditors(page);
  await page.waitForFunction(({ heading, offset, y }) => {
    const target = heading && document.getElementById(heading);
    return Math.abs((target ? target.getBoundingClientRect().top : window.scrollY) - (target ? offset : y)) < 8;
  }, saved);
}

async function findFixture(page, site) {
  const files = await readdir(dist, { recursive: true });
  const candidates = [];
  for (const file of files.filter((file) => file.endsWith('index.html'))) {
    const html = await readFile(new URL(file.replaceAll('\\', '/'), dist), 'utf8');
    if (html.includes('data-nav-recap')) candidates.push(file.replaceAll('\\', '/').replace(/index\.html$/, ''));
  }
  // Prefer a word directly below a lazy editor. Directory order differs by OS.
  const regression = 'web-apps/08-release/';
  candidates.sort((a, b) => Number(b === regression) - Number(a === regression));
  for (const candidate of candidates) {
    await page.goto(site.url + candidate, { waitUntil: 'networkidle' });
    const links = await page.locator('[data-nav-recap]').evaluateAll((buttons) => buttons.map((button) => {
      const card = document.getElementById(button.getAttribute('popovertarget'));
      return { trigger: button.getAttribute('popovertarget'), href: card?.querySelector('a[href]')?.href };
    }));
    for (const link of links) {
      if (!link.href) continue;
      const destination = new URL(link.href).pathname.slice(new URL(site.url).pathname.length);
      try {
        const html = await readFile(new URL(`${destination.replace(/\/$/, '')}/index.html`, dist), 'utf8');
        if (html.includes('data-nav-stumble')) return { url: site.url + candidate, ...link };
      } catch {
        // Another card may link to a page with prerequisites for the two-level test.
      }
    }
  }
  throw new Error('A real recap card linking to a lesson with earlier concepts is required.');
}

async function runViewport(browser, site, fixture, width, theme) {
  const prefix = `${width}-${theme}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((theme) => localStorage.setItem('starlight-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const trigger = () => page.locator(`[data-nav-recap][popovertarget="${fixture.trigger}"]`);
  const card = () => page.locator(`[data-nav-card][id="${fixture.trigger}"]`);
  const reset = async () => {
    await page.goto(fixture.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => sessionStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
  };
  try {
    await reset();
    await check(`${prefix} the inline recap has a 48 × 48 hit area and focuses the teaching link first`, async () => {
      await noTicket(page);
      const top = await trigger().evaluate((button) => {
        button.scrollIntoView({ block: 'center', behavior: 'instant' });
        return button.getBoundingClientRect().top;
      });
      await settleVisibleEditors(page);
      const hit = await trigger().evaluate((button) => {
        const box = button.getBoundingClientRect();
        const target = getComputedStyle(button, '::before');
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const corners = [-23, 23].flatMap((dx) => [-23, 23].map((dy) => [x + dx, y + dy]));
        return {
          x, y: y + 23, top: box.top, boxHeight: box.height, display: getComputedStyle(button).display,
          width: parseFloat(target.width), height: parseFloat(target.height),
          hits: corners.every(([x, y]) => button.contains(document.elementFromPoint(x, y))),
        };
      });
      assert.ok(Math.abs(hit.top - top) < 24, `Recap moved from ${top} to ${hit.top} while loading`);
      assert.match(hit.display, /^inline(?:-block)?$/);
      assert.ok(hit.boxHeight < 48 && hit.width >= 48 && hit.height >= 48 && hit.hits,
        `Expected an inline word and a separate 48 × 48 hit area, got ${JSON.stringify(hit)}`);
      await page.mouse.click(hit.x, hit.y);
      await card().waitFor({ state: 'visible' });
      assert.equal(await card().getAttribute('role'), 'dialog');
      assert.ok(await card().getAttribute('aria-label') || await card().getAttribute('aria-labelledby'));
      await page.waitForFunction((id) => document.getElementById(id)?.querySelector('a[href]') === document.activeElement, fixture.trigger);
      await page.keyboard.press('Tab');
      assert.equal(await card().getByRole('button', { name: '閉じる', exact: true }).evaluate((button) => document.activeElement === button), true);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await card().locator('a[href]').evaluate((link) => document.activeElement === link), true);
      const box = await card().boundingBox();
      assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= 901);
      if (width < 600) assert.ok(box.y + box.height >= 898, 'Mobile recap should touch the bottom edge');
      await screenshot(page, `${prefix}-card`);
    });
    await check(`${prefix} Escape closes the recap and restores trigger focus`, async () => {
      await page.keyboard.press('Escape');
      await card().waitFor({ state: 'hidden' });
      await page.waitForFunction((id) => document.activeElement?.getAttribute('popovertarget') === id, fixture.trigger);
      assert.equal(await trigger().evaluate((button) => document.activeElement === button), true);
    });
    await check(`${prefix} the labelled close button restores trigger focus`, async () => {
      await trigger().click();
      await card().getByRole('button', { name: '閉じる', exact: true }).click();
      await card().waitFor({ state: 'hidden' });
      await page.waitForFunction((id) => document.activeElement?.getAttribute('popovertarget') === id, fixture.trigger);
      assert.equal(await trigger().evaluate((button) => document.activeElement === button), true);
    });
    await page.evaluate(() => {
      const controls = document.createElement('div');
      controls.id = 'nav-test-focus';
      controls.style.cssText = 'position:fixed;top:70px;left:20px;z-index:9999;background:var(--sl-color-bg)';
      controls.innerHTML = '<span>outside text</span><br><a href="#">outside link</a><br><input aria-label="outside input">';
      controls.querySelector('a').addEventListener('click', (event) => event.preventDefault());
      document.body.append(controls);
    });
    await check(`${prefix} clicking outside text closes the recap and returns focus`, async () => {
      await trigger().click();
      await card().waitFor({ state: 'visible' });
      await page.locator('#nav-test-focus span').click();
      await card().waitFor({ state: 'hidden' });
      await page.waitForFunction((id) => document.activeElement?.getAttribute('popovertarget') === id, fixture.trigger);
    });
    await check(`${prefix} clicking an outside link or input keeps its focus`, async () => {
      for (const selector of ['a', 'input']) {
        await trigger().click();
        await card().waitFor({ state: 'visible' });
        const control = page.locator(`#nav-test-focus ${selector}`);
        await card().evaluate((element) => {
          delete element.dataset.testClosed;
          function onToggle(event) {
            if (event.newState !== 'closed') return;
            element.dataset.testClosed = '';
            element.removeEventListener('toggle', onToggle);
          }
          element.addEventListener('toggle', onToggle);
        });
        await control.click();
        await card().and(page.locator('[data-test-closed]')).waitFor({ state: 'attached' });
        assert.equal(await control.evaluate((element) => document.activeElement === element), true);
      }
      await trigger().click();
      await card().waitFor({ state: 'visible' });
      // Focus without scrolling: on wide screens a scroll that hides the word also closes its card.
      await page.locator('#nav-test-focus input').evaluate((input) => input.focus({ preventScroll: true }));
      await page.keyboard.press('Escape');
      await card().waitFor({ state: 'hidden' });
      assert.equal(await trigger().evaluate((button) => document.activeElement === button), true);
      await page.locator('#nav-test-focus').evaluate((element) => element.remove());
    });
    if (width >= 600) await check(`${prefix} the desktop card flips above the word and follows scrolling`, async () => {
      // The fixture word can sit near the end of the page; leave room to scroll past it.
      await page.evaluate(() => { document.body.style.paddingBottom = '100vh'; });
      await trigger().evaluate((button) => window.scrollBy(0, button.getBoundingClientRect().bottom - (innerHeight - 60)));
      await trigger().click();
      // A closed card keeps its previous coordinates. The open toggle handler positions it before focusing its link.
      await page.waitForFunction((id) => {
        const card = document.getElementById(id);
        return card.matches(':popover-open') && card.querySelector('a[href]') === document.activeElement;
      }, fixture.trigger);
      const anchor = await trigger().boundingBox();
      const box = await card().boundingBox();
      assert.ok(box && anchor && box.y + box.height <= anchor.y - 7, 'The card should sit above the word');
      await page.evaluate(() => window.scrollBy(0, 45));
      // Compare against the word, not the first measurement: the card can settle after it opens.
      await page.waitForFunction(({ id, before }) => {
        const word = document.querySelector(`[popovertarget="${id}"]`).getBoundingClientRect();
        const card = document.getElementById(id).getBoundingClientRect();
        return word.top < before - 35 && card.bottom <= word.top - 7 && card.bottom >= word.top - 16;
      }, { id: fixture.trigger, before: anchor.y });
      const movedAnchor = await trigger().boundingBox();
      const moved = await card().boundingBox();
      assert.ok(moved && movedAnchor && moved.y + moved.height <= movedAnchor.y - 7, 'The scrolled card should still clear the word');
      await page.keyboard.press('Escape');
    });
    let original;
    await check(`${prefix} a teaching link creates a return ticket without covering AI`, async () => {
      await trigger().click();
      original = await position(page);
      await card().locator('a[href]').click();
      await page.waitForURL(fixture.href);
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
      const ticket = await page.locator('[data-return-ticket]').boundingBox();
      const ai = await page.locator('[data-ai-launcher]').boundingBox();
      assert.ok(ticket && ai && ticket.height >= 48);
      assert.ok(ticket.x + ticket.width <= ai.x || ai.x + ai.width <= ticket.x || ticket.y + ticket.height <= ai.y || ai.y + ai.height <= ticket.y,
        'Return ticket overlaps AI launcher');
      assert.match(await page.locator('[data-return-link]').innerText(), /続きに戻る/);
      assert.ok(await page.locator('[data-return-label]').evaluate((label) => {
        const caption = label.previousElementSibling;
        return label.textContent.trim().length > 0 && label.getBoundingClientRect().top >= caption.getBoundingClientRect().bottom - 1;
      }), 'The destination title should have its own line');
      await screenshot(page, `${prefix}-return-ticket`);
    });
    await check(`${prefix} return restores the original heading and offset`, async () => {
      await returnTo(page, fixture.url, original);
      await noTicket(page);
    });
    await check(`${prefix} manual scrolling ends reading position restoration`, async () => {
      // Simulate a late layout change after the learner has started moving down.
      const start = await page.evaluate(() => window.scrollY);
      // Scroll over the word, outside the independently scrolling desktop sidebar and editor.
      const word = await trigger().boundingBox();
      assert.ok(word && word.y >= 0 && word.y + word.height <= 900, 'Return should restore the word in view');
      await page.mouse.move(word.x + word.width / 2, word.y + word.height / 2);
      await page.mouse.wheel(0, 180);
      await page.waitForFunction((y) => window.scrollY > y + 75, start);
      await page.evaluate(async () => {
        const main = document.querySelector('main');
        const padding = main.style.paddingBottom;
        main.style.paddingBottom = '20rem';
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        main.style.paddingBottom = padding;
      });
      assert.ok(await page.evaluate((y) => window.scrollY > y + 75, start), 'A resize pulled the reader back');
    });
    await check(`${prefix} two detours return through both saved reading positions`, async () => {
      await trigger().click();
      const firstPosition = await position(page);
      await card().locator('a[href]').click();
      await page.waitForURL(fixture.href);
      const secondUrl = page.url();
      const stumble = page.locator('[data-nav-stumble]');
      await stumble.locator('summary').click();
      const next = stumble.locator('a[href]').filter({ hasNotText: /^$/ }).first();
      const target = await next.getAttribute('href');
      assert.ok(target);
      const secondPosition = await position(page);
      await next.click();
      await page.waitForURL(new URL(target, secondUrl).href);
      assert.match(await page.locator('[data-return-ticket]').innerText(), /ほかに\s*1\s*つ/);
      assert.ok(await page.locator('[data-return-count]').evaluate((count) => {
        const caption = count.previousElementSibling.getBoundingClientRect();
        return count.getBoundingClientRect().top < caption.bottom;
      }), 'The other-ticket count should be on the caption line');
      await returnTo(page, secondUrl, secondPosition);
      await page.locator('[data-return-marker]').waitFor({ state: 'hidden' });
      await returnTo(page, fixture.url, firstPosition);
      await noTicket(page);
    });
    await check(`${prefix} stumbled concepts are collapsed inside the summary`, async () => {
      await page.goto(fixture.url, { waitUntil: 'networkidle' });
      const stumble = page.locator('[data-nav-stumble]');
      assert.equal(await stumble.getAttribute('open'), null);
      assert.equal(await stumble.evaluate((element) => !!element.closest('.tldr')), true);
      const links = stumble.locator('a');
      assert.ok(await links.count() > 0 && await links.count() <= 8);
      await stumble.locator('summary').click();
      assert.equal(await links.evaluateAll((anchors) => {
        const gaps = anchors.slice(1).map((link, index) => link.getBoundingClientRect().top - anchors[index].getBoundingClientRect().bottom);
        return gaps.every((gap) => Math.abs(gap - gaps[0]) < 1) && anchors.every((link) => {
          const [name, location] = link.children;
          return name && location && link.getBoundingClientRect().height >= 48
            && location.getBoundingClientRect().top >= name.getBoundingClientRect().bottom - 1
            && parseFloat(getComputedStyle(location).fontSize) < parseFloat(getComputedStyle(name).fontSize);
        });
      }), true);
      await stumble.scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-stumble`);
    });
    await check(`${prefix} next-page navigation does not create a return ticket`, async () => {
      await reset();
      const next = page.locator('a[rel="next"]').first();
      await next.click();
      await page.waitForLoadState('networkidle');
      await noTicket(page);
    });
    await check(`${prefix} sidebar navigation does not create a return ticket`, async () => {
      await reset();
      if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
      const link = page.locator('#starlight__sidebar a[href$="/get-started/01-what-is-csharp/"]').first();
      if (!await link.isVisible()) {
        await page.locator('#starlight__sidebar details:not([open]):has(a[href$="/get-started/01-what-is-csharp/"])').locator('summary').first().click();
      }
      await link.click();
      await page.waitForLoadState('networkidle');
      await noTicket(page);
    });
    await check(`${prefix} a map place creates a return ticket`, async () => {
      await reset();
      await page.goto(`${site.url}get-started/05-strings/`, { waitUntil: 'networkidle' });
      await page.locator('[data-map-open]').first().click();
      const target = page.locator('dialog[data-map-dialog] a[data-map-pages]').first();
      await target.waitFor({ state: 'visible' });
      const href = await target.getAttribute('href');
      await target.click();
      await page.waitForURL(new URL(href, site.url).href);
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
      assert.match(await page.locator('[data-return-link]').innerText(), /文字列/);
    });
    await check(`${prefix} a real search result creates a return ticket`, async () => {
      await reset();
      await page.locator('site-search button[data-open-modal]').click();
      await page.locator('.pagefind-ui__search-input').fill('変数');
      const result = page.locator('.pagefind-ui__result-link').first();
      await result.waitFor({ state: 'visible' });
      const href = await result.getAttribute('href');
      await result.click();
      await page.waitForURL(new URL(href, site.url).href);
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
    });
    await check(`${prefix} returning normally discards the matching ticket`, async () => {
      await reset();
      await trigger().click();
      await card().locator('a[href]').click();
      await page.waitForURL(fixture.href);
      await page.goto(fixture.url, { waitUntil: 'networkidle' });
      await noTicket(page);
    });
    await check(`${prefix} browser Back preserves normal navigation and clears the matching ticket`, async () => {
      await reset();
      await trigger().click();
      await card().locator('a[href]').click();
      await page.waitForURL(fixture.href);
      await page.goBack({ waitUntil: 'networkidle' });
      assert.equal(new URL(page.url()).pathname, new URL(fixture.url).pathname);
      await noTicket(page);
    });
    await check(`${prefix} dismiss discards one ticket`, async () => {
      await reset();
      await trigger().click();
      await card().locator('a[href]').click();
      await page.waitForURL(fixture.href);
      await page.getByRole('button', { name: '戻る札を消す', exact: true }).click();
      await noTicket(page);
    });
    await page.goto(`${site.url}glossary/`, { waitUntil: 'networkidle' });
    await check(`${prefix} the glossary contains all concepts with progress labels`, async () => {
      assert.equal(await page.locator('[data-glossary-entry]').count(), concepts.length);
      assert.equal(await page.locator('[data-glossary-entry]#foreach').count(), 1);
      assert.match(await page.locator('[data-glossary-entry]#console-write-line').innerText(), /まだ/);
      const sidebar = page.locator('#starlight__sidebar a[href$="/glossary/"]').first();
      assert.equal(await sidebar.evaluate((element) => {
        const map = document.querySelector('#starlight__sidebar a[href$="/map/"]');
        const about = document.querySelector('#starlight__sidebar a[href$="/about/"]');
        return !!map && !!about && !!(map.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
          && !!(element.compareDocumentPosition(about) & Node.DOCUMENT_POSITION_FOLLOWING);
      }), true);
      await screenshot(page, `${prefix}-glossary`);
    });
    await check(`${prefix} glossary filtering matches concepts and clears without navigation`, async () => {
      const filter = page.locator('[data-glossary-filter]');
      await filter.fill('Console.WriteLine');
      await page.waitForFunction((total) =>
        document.querySelectorAll('[data-glossary-entry]:not([hidden])').length < total, concepts.length);
      assert.equal(await page.locator('[data-glossary-entry]#console-write-line').isVisible(), true);
      assert.equal(await page.locator('[data-glossary-entry]#foreach').isVisible(), false);
      await filter.fill('該当しない用語の確認用文字列');
      assert.equal(await page.locator('[data-glossary-entry]:visible').count(), 0);
      await filter.fill('');
      assert.equal(await page.locator('[data-glossary-entry]:not([hidden])').count(), concepts.length);
    });
    await check(`${prefix} glossary responds to saved learning progress`, async () => {
      await page.evaluate(() => {
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { 'get-started/01-what-is-csharp': true } }));
        window.dispatchEvent(new Event('cslearn:progress'));
      });
      await page.waitForFunction(() => document.getElementById('console-write-line')?.textContent?.includes('✓ 学んだ'));
      assert.match(await page.locator('#foreach[data-glossary-entry]').innerText(), /まだ/);
    });
    await check(`${prefix} glossary filtering searches terms`, async () => {
      await page.locator('[data-glossary-filter]').fill('.NET SDK');
      assert.equal(await page.locator('#runtime[data-glossary-entry]').isVisible(), true);
      assert.equal(await page.locator('#arrays[data-glossary-entry]').isVisible(), false);
    });
    await check(`${prefix} glossary filtering searches the recap sentence`, async () => {
      await page.locator('[data-glossary-filter]').fill(conceptRecaps.variables.recap);
      assert.equal(await page.locator('#variables[data-glossary-entry]').isVisible(), true);
      assert.equal(await page.locator('#runtime[data-glossary-entry]').isVisible(), false);
    });
    await check(`${prefix} a glossary teaching link creates a return ticket`, async () => {
      await page.locator('[data-glossary-filter]').fill('');
      const target = page.locator('#console-write-line[data-glossary-entry] a').first();
      const href = await target.getAttribute('href');
      await target.click();
      await page.waitForURL(new URL(href, site.url).href);
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
      assert.match(await page.locator('[data-return-link]').innerText(), /用語集/);
    });
    await check(`${prefix} rendered navigation reports no browser errors`, async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }
}

async function runFallbacks(browser, site, fixture) {
  const plain = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await plain.newPage();
    await check('the glossary keeps all concepts readable without JavaScript', async () => {
      await page.goto(`${site.url}glossary/`);
      assert.equal(await page.locator('[data-glossary-entry]').count(), concepts.length);
      assert.equal(await page.locator('[data-glossary-entry][hidden]').count(), 0);
      await noOverflow(page, 'glossary without JavaScript');
    });
  } finally {
    await plain.close();
  }
  const recoverable = await browser.newContext();
  try {
    const page = await recoverable.newPage();
    await check('corrupt storage recovers and a detour saves its source without a fragment', async () => {
      await page.goto(fixture.url, { waitUntil: 'networkidle' });
      await page.evaluate(() => sessionStorage.setItem('cslearn:return', '{broken'));
      await page.reload({ waitUntil: 'networkidle' });
      await noTicket(page);
      assert.deepEqual(await page.evaluate(() => JSON.parse(sessionStorage.getItem('cslearn:return'))), { stack: [] });
      await page.evaluate(() => {
        sessionStorage.setItem('cslearn:return', '{broken again');
        history.replaceState(null, '', '#reading-position');
      });
      await page.locator(`[data-nav-recap][popovertarget="${fixture.trigger}"]`).click();
      await page.locator(`[data-nav-card][id="${fixture.trigger}"] a[href]`).click();
      await page.waitForURL(fixture.href);
      await page.locator('[data-return-ticket]').waitFor({ state: 'visible' });
      assert.equal(await page.locator('[data-return-link]').getAttribute('href'), fixture.url);
      assert.deepEqual(await page.evaluate(() => JSON.parse(sessionStorage.getItem('cslearn:return')).stack.map(({ url }) => url)),
        [fixture.url]);
    });
    await check('both ticket controls act on the latest stored stack', async () => {
      const updated = `${site.url}glossary/`;
      const added = `${site.url}map/`;
      await page.evaluate(({ updated, added }) => {
        const location = (url, title) => ({ url, title, heading: '', offset: 0, ratio: 0 });
        sessionStorage.setItem('cslearn:return', JSON.stringify({ stack: [location(updated, '用語集'), location(added, '知識マップ')] }));
      }, { updated, added });
      await page.locator('[data-return-dismiss]').click();
      assert.equal(await page.locator('[data-return-link]').getAttribute('href'), updated);
      await page.evaluate((url) => {
        const { stack } = JSON.parse(sessionStorage.getItem('cslearn:return'));
        stack.push({ url, title: '知識マップ', heading: '', offset: 0, ratio: 0 });
        sessionStorage.setItem('cslearn:return', JSON.stringify({ stack }));
      }, added);
      await page.locator('[data-return-link]').click();
      await page.waitForURL(added);
      await page.locator('[data-return-marker]').waitFor({ state: 'visible' });
      assert.equal(await page.locator('[data-return-link]').getAttribute('href'), updated);
    });
  } finally {
    await recoverable.close();
  }
  const unavailable = await browser.newContext();
  await unavailable.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', { configurable: true, get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  try {
    const page = await unavailable.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await check('unavailable session storage preserves teaching links without a ticket', async () => {
      await page.goto(fixture.url, { waitUntil: 'networkidle' });
      await page.locator(`[data-nav-recap][popovertarget="${fixture.trigger}"]`).click();
      await page.locator(`[data-nav-card][id="${fixture.trigger}"] a[href]`).click();
      await page.waitForURL(fixture.href);
      await noTicket(page);
      assert.deepEqual(errors, []);
    });
  } finally {
    await unavailable.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const shard = parseShard(args);
  await access(new URL('index.html', dist));
  await mkdir(shots, { recursive: true });
  const site = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const fixture = await findFixture(page, site);
    await page.close();
    console.log(`教材 ${fixture.url} → ${fixture.href}`);
    // どの組も自分で画面を開いて閉じるので、互いに独立している。CI は --shard で何台かに分け、手元では --only で選べる
    const tasks = [];
    const add = (name, run) => tasks.push({ name, run });
    for (const width of [320, 375, 1280]) {
      for (const theme of ['dark', 'light']) {
        if (width !== 320) add(`navigation ${width} ${theme}`, () => runViewport(browser, site, fixture, width, theme));
        add(`tiers ${width} ${theme}`, () => checkTierGuidance(browser, site, width, theme));
        add(`procedural-meshes ${width} ${theme}`, () => checkProceduralMeshesLessons(browser, site, width, theme));
        add(`pseudorandom-noise ${width} ${theme}`, () => checkPseudorandomNoiseLessons(browser, site, width, theme));
        add(`surface ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, surfaceSeries));
        add(`prototype ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, prototypeSeries));
        add(`tower-defense ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, towerDefenseSeries));
        add(`flow ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, flowSeries));
        add(`custom-srp ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, customSrpSeries));
        add(`hex-map ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, hexMapSeries));
        add(`mesh-basics ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, meshBasicsSeries));
        add(`marching-squares ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, marchingSquaresSeries));
        add(`rendering ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, renderingSeries));
        add(`advanced-rendering ${width} ${theme}`, () => checkUnitySeries(browser, site, width, theme, advancedRenderingSeries));
        add(`missing-semester ${width} ${theme}`, () => checkMissingSemester(browser, site, width, theme));
        add(`game-patterns ${width} ${theme}`, () => checkGamePatterns(browser, site, width, theme));
      }
      if (width === 320) continue;
      add(`movement ${width}`, () => checkMovementLessons(browser, site, width));
      add(`object-management ${width}`, () => checkObjectManagementLessons(browser, site, width));
    }
    add('fallbacks', () => runFallbacks(browser, site, fixture));
    const mine = takeShard(selectTasks(tasks, args), shard);
    console.log(`検査 ${tasks.length} 組のうち ${mine.length} 組 (${shard.index}/${shard.total})`);
    for (const { run } of mine) await run();
    console.log(`\n結果 ${passed} 成功 / 0 失敗 / スクリーンショット ${imageCount} 枚`);
    console.log(`保存先 ${shots}`);
  } finally {
    await browser.close();
    await site.close();
  }
}

main().catch((error) => {
  console.error(`ナビゲーション検証に失敗しました (${passed} 成功後)。`, error);
  process.exitCode = 1;
});
