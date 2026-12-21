import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { conceptRecaps } from '../src/data/concept-recaps.mjs';
import { concepts } from '../src/data/concepts.mjs';
import { checkpointNotes } from '../src/data/checkpoints.mjs';
import { workshopAliases, workshops } from '../src/data/workshops.mjs';
import { getKnowledgeMap } from '../src/data/knowledge-map.mjs';
import { loadLessons, loadReference } from './check-concepts.mjs';
import { buildNavigationData, priorConceptNames, teachingTargets } from './navigation-data.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const lessons = loadLessons(root);
const { regions, byPage } = buildNavigationData(root);

test('default navigation root is independent of the working directory', () => {
  const moduleURL = new URL('./navigation-data.mjs', import.meta.url).href;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { getNavigationData } from ${JSON.stringify(moduleURL)}; console.log(getNavigationData().byPage.size);`],
  { cwd: tmpdir(), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(Number(result.stdout.trim()), byPage.size);
});

test('draft pages and their teaching links are excluded in production and included in development', () => {
  const fixtureRoot = mkdtempSync(join(tmpdir(), 'navigation-drafts-'));
  try {
    cpSync(join(root, 'src/content/docs'), join(fixtureRoot, 'src/content/docs'), { recursive: true });
    cpSync(join(root, 'code'), join(fixtureRoot, 'code'), { recursive: true });
    cpSync(join(root, 'unity/Assets/Movement'), join(fixtureRoot, 'unity/Assets/Movement'), { recursive: true });
    cpSync(join(root, 'unity/Assets/ObjectManagement'), join(fixtureRoot, 'unity/Assets/ObjectManagement'), { recursive: true });
    cpSync(join(root, 'unity/Assets/ProceduralMeshes'), join(fixtureRoot, 'unity/Assets/ProceduralMeshes'), { recursive: true });
    cpSync(join(root, 'unity/Assets/PseudorandomNoise'), join(fixtureRoot, 'unity/Assets/PseudorandomNoise'), { recursive: true });
    cpSync(join(root, 'unity/Assets/PseudorandomSurfaces'), join(fixtureRoot, 'unity/Assets/PseudorandomSurfaces'), { recursive: true });
    cpSync(join(root, 'unity/Assets/Prototypes'), join(fixtureRoot, 'unity/Assets/Prototypes'), { recursive: true });
    cpSync(join(root, 'unity/Assets/TowerDefense'), join(fixtureRoot, 'unity/Assets/TowerDefense'), { recursive: true });
    cpSync(join(root, 'unity/Assets/Flow'), join(fixtureRoot, 'unity/Assets/Flow'), { recursive: true });
    cpSync(join(root, 'unity/Assets/CustomSRP'), join(fixtureRoot, 'unity/Assets/CustomSRP'), { recursive: true });
    cpSync(join(root, 'unity/Assets/HexMap'), join(fixtureRoot, 'unity/Assets/HexMap'), { recursive: true });
    cpSync(join(root, 'unity/Assets/MeshBasics'), join(fixtureRoot, 'unity/Assets/MeshBasics'), { recursive: true });
    cpSync(join(root, 'unity/Assets/MarchingSquares'), join(fixtureRoot, 'unity/Assets/MarchingSquares'), { recursive: true });
    cpSync(join(root, 'unity/Assets/Rendering'), join(fixtureRoot, 'unity/Assets/Rendering'), { recursive: true });
    cpSync(join(root, 'unity/Assets/AdvancedRendering'), join(fixtureRoot, 'unity/Assets/AdvancedRendering'), { recursive: true });
    cpSync(join(root, 'unity/Assets/GamePatterns'), join(fixtureRoot, 'unity/Assets/GamePatterns'), { recursive: true });
    const page = join(fixtureRoot, 'src/content/docs/get-started/04-variables-and-types.mdx');
    const content = readFileSync(page, 'utf8');
    writeFileSync(page, content.replace(/^---\r?\n/, '---\ndraft: true # unpublished\n'));
    const production = buildNavigationData(fixtureRoot, { dev: false });
    const development = buildNavigationData(fixtureRoot, { dev: true });
    assert.equal(production.byPage.has('get-started/04-variables-and-types'), false);
    assert.equal(development.byPage.has('get-started/04-variables-and-types'), true);
    for (const { prior, stumble } of production.byPage.values()) {
      assert.ok([...prior, ...stumble].every(({ target }) => target.slug !== 'get-started/04-variables-and-types'));
    }
    const productionPages = production.regions.flatMap(({ entries }) => entries.flatMap(({ pages }) => pages));
    assert.ok(productionPages.every(({ slug }) => slug !== 'get-started/04-variables-and-types'));
    assert.ok(development.byPage.get('get-started/05-strings').prior.some(({ target }) => target.slug === 'get-started/04-variables-and-types'));
    const productionConcepts = production.regions.flatMap(({ entries }) => entries);
    assert.equal(productionConcepts.length, concepts.length);
    const draftOnly = productionConcepts.find(({ concept }) => concept.id === 'characters');
    assert.ok(draftOnly);
    assert.deepEqual(draftOnly.pages, []);
    assert.equal(draftOnly.region, regions.find(({ entries }) => entries.some(({ concept }) => concept.id === 'characters')).id);
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
});

test('recaps have real concept IDs, short text, and valid headings in their teaching tracks', () => {
  const targets = teachingTargets(lessons);
  for (const [id, { recap, heading }] of Object.entries(conceptRecaps)) {
    assert.ok(recap.length > 0 && [...recap].length <= 70, id);
    for (const track of Object.keys(heading ?? {})) {
      assert.ok(targets.get(id).find((target) => target.track === track)?.anchor, id);
    }
  }
  const id = concepts[0].id;
  assert.throws(() => teachingTargets(lessons, concepts, { 'no-such-concept': { recap: '仮の文。' } }), /概念 ID/);
  assert.throws(() => teachingTargets(lessons, concepts, { [id]: { recap: 'あ'.repeat(71) } }), /形式が不正/);
  assert.throws(() => teachingTargets(lessons, concepts, { [id]: { recap: '仮の文。', heading: { path: '存在しない見出し' } } }), /見出しが見つかりません/);
});

test('teaching headings use GitHub slugs, including a conflict with an earlier heading', () => {
  const result = teachingTargets({ path: [{ slug: 'get-started/example', title: '例', headings: ['C#?', 'C#!'] }] },
    [{ id: 'example', introducedIn: { path: 'get-started/example' } }],
    { example: { recap: '仮の文。', heading: { path: 'C#!' } } });
  assert.equal(result.get('example')[0].anchor, 'c-1');
});

test('every peek option matches a distinct real inline code spelling', () => {
  const inline = new Set(Object.values(lessons).flat()
    .flatMap(({ code }) => code.filter(({ kind }) => kind === 'inline').map(({ text }) => text)));
  for (const { id, peek } of concepts) {
    assert.ok(Array.isArray(peek), id);
    assert.equal(new Set(peek).size, peek.length, id);
    for (const spelling of peek) {
      assert.ok(inline.has(spelling), `${id} ${spelling}`);
      assert.ok(spelling.length > 1, `${id} ${spelling}`);
    }
  }
});

test('prior scope and stumble exclude the current and future pages and accept the C# path in Unity', () => {
  const firstPage = byPage.get('get-started');
  assert.deepEqual(firstPage, { prior: [], stumble: [] });
  const course = byPage.get('course/week1').prior;
  assert.ok(course.length && course.every(({ target }) => target.track === 'course' && target.slug === 'course/week0'));
  const unity = byPage.get('unity').prior;
  assert.ok(unity.some(({ concept }) => concept.id === 'arrays'));
  assert.ok(unity.every(({ target }) => target.track === 'path'));
  const variables = byPage.get('get-started/04-variables-and-types');
  assert.ok(variables.stumble.some(({ concept }) => concept.id === 'console-write-line'));
  assert.ok(!variables.prior.some(({ concept }) => concept.id === 'variables' || concept.id === 'arrays'));
  for (const { prior, stumble } of byPage.values()) {
    assert.ok(stumble.length <= 8);
    assert.deepEqual(stumble.map((item) => prior.indexOf(item)), stumble.map((item) => prior.indexOf(item)).sort((a, b) => a - b));
  }
});

test('the glossary includes every concept once, and AI drops the oldest names at its limit', () => {
  assert.deepEqual(regions.flatMap(({ entries }) => entries.map(({ concept }) => concept.id)).sort(),
    concepts.map(({ id }) => id).sort());
  const prior = ['古いもの', '変数', '配列'].map((name) => ({ concept: { name } }));
  assert.deepEqual(priorConceptNames(prior, 5), ['変数', '配列']);
  assert.deepEqual(priorConceptNames(prior, 0), []);
  const unity = byPage.get('unity/basics/07-organic-variety').prior;
  assert.ok(priorConceptNames(unity).join('\n').length <= 2000);
  assert.ok(priorConceptNames(unity).includes(unity.at(-1).concept.name));
});

test('practice reviews the course tools alongside the learning path', () => {
  const janken = byPage.get('practice/01-janken').prior;
  const courseReviews = janken.filter(({ target }) => target.track === 'course');
  assert.deepEqual(courseReviews.map(({ concept, target }) => [concept.id, target.slug]), [
    ['random', 'course/week4'], ['json', 'course/week4'], ['file-io', 'course/week6'],
  ]);
  assert.ok(janken.some(({ concept, target }) => concept.id === 'enum' && target.slug === 'types/02-enums'));
  assert.ok(byPage.get('async-and-resources/03-async-streams-and-cancellation')
    .prior.every(({ target }) => target.track === 'path'));
});

test('source generation reviews reflection and links to the course reading on regular expressions', () => {
  const { prior } = byPage.get('advanced/03-source-generators');
  assert.ok(prior.some(({ concept, target }) =>
    concept.id === 'reflection' && target.slug === 'advanced/02-reflection-and-attributes'));
  assert.ok(prior.some(({ concept, target }) =>
    concept.id === 'regex' && target.slug === 'course/week7'));
  assert.ok(!byPage.get('advanced/02-reflection-and-attributes').prior
    .some(({ concept }) => concept.id === 'regex'));
});


test('Unity includes 150 lessons and the seven noise lessons follow the mesh series', () => {
  const noise = [
    '01-hashing', '02-hashing-space', '03-value-noise', '04-perlin-noise',
    '05-noise-variants', '06-voronoi-noise', '07-simplex-noise',
  ]
    .map((slug) => `unity/pseudorandom-noise/${slug}`);
  assert.equal(lessons.unity.filter(({ overview }) => !overview).length, 150);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/pseudorandom-noise');
  assert.deepEqual(lessons.unity.slice(start, start + noise.length + 1).map(({ slug }) => slug), ['unity/pseudorandom-noise', ...noise]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/procedural-meshes/10-icosphere');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  for (const slug of noise) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
  }
});

test('the six surface lessons follow noise and appear in the map and checkpoints', () => {
  const surfaces = [
    '01-surface-elevation', '02-simplex-derivatives', '03-perlin-derivatives', '04-voronoi-derivatives',
    '05-spherical-elevation', '06-surface-flow',
  ].map((slug) => `unity/pseudorandom-surfaces/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/pseudorandom-surfaces');
  assert.deepEqual(lessons.unity.slice(start, start + surfaces.length + 1).map(({ slug }) => slug),
    ['unity/pseudorandom-surfaces', ...surfaces]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/pseudorandom-noise/07-simplex-noise');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  for (const slug of surfaces) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
  }
});

test('the seven prototypes follow surfaces and appear in the map and checkpoints', () => {
  const prototypes = ['01-paddle-square', '02-minecomb', '03-runner-2', '04-maze-2',
    '05-serpensquares', '06-match-3', '07-bouncy-ball-shooter']
    .map((slug) => `unity/prototypes/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/prototypes');
  assert.deepEqual(lessons.unity.slice(start, start + prototypes.length + 1).map(({ slug }) => slug), ['unity/prototypes', ...prototypes]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/pseudorandom-surfaces/06-surface-flow');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  for (const slug of prototypes) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
  }
});

test('the six Tower Defense lessons follow Prototypes and supply map and checkpoint entries', () => {
  const towerDefense = ['01-the-board', '02-enemies', '03-towers', '04-ballistics', '05-scenarios', '06-animation']
    .map((slug) => `unity/tower-defense/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/tower-defense');
  assert.deepEqual(lessons.unity.slice(start, start + towerDefense.length + 1).map(({ slug }) => slug),
    ['unity/tower-defense', ...towerDefense]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/prototypes/07-bouncy-ball-shooter');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  for (const slug of towerDefense) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
  }
});

test('the four Flow lessons follow Tower Defense and supply map and checkpoint entries', () => {
  const flow = ['01-texture-distortion', '02-directional-flow', '03-waves', '04-looking-through-water']
    .map((slug) => `unity/flow/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/flow');
  assert.deepEqual(lessons.unity.slice(start, start + flow.length + 1).map(({ slug }) => slug), ['unity/flow', ...flow]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/tower-defense/06-animation');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  for (const slug of flow) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
  }
});

test('the seventeen Custom SRP lessons follow Flow and supply map, checkpoints and glossary entries', () => {
  const customSrp = ['01-custom-render-pipeline', '02-draw-calls', '03-directional-lights', '04-directional-shadows', '05-baked-light', '06-shadow-masks', '07-lod-and-reflections', '08-complex-maps', '09-point-and-spot-lights', '10-point-and-spot-shadows', '11-post-processing', '12-hdr', '13-color-grading', '14-multiple-cameras', '15-particles', '16-render-scale', '17-fxaa']
    .map((slug) => `unity/custom-srp/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/custom-srp');
  assert.deepEqual(lessons.unity.slice(start, start + customSrp.length + 1).map(({ slug }) => slug), ['unity/custom-srp', ...customSrp]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/flow/04-looking-through-water');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of customSrp) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    assert.ok(glossary.some(({ concept, pages }) => concept.introducedIn.unity === slug &&
      pages.some((page) => page.slug === slug)), slug);
  }
});


test('the twenty-seven Hex Map lessons follow Custom SRP and supply map, checkpoints and glossary entries', () => {
  const hexMap = [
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
  ]
    .map((slug) => `unity/hex-map/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === 'unity/hex-map');
  assert.deepEqual(lessons.unity.slice(start, start + hexMap.length + 1).map(({ slug }) => slug), ['unity/hex-map', ...hexMap]);
  assert.equal(lessons.unity[start - 1].slug, 'unity/custom-srp/17-fxaa');
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of hexMap) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    assert.ok(glossary.some(({ concept, pages }) => concept.introducedIn.unity === slug &&
      pages.some((page) => page.slug === slug)), slug);
  }
});

test('the four Mesh Basics lessons follow Hex Map and connect map, checkpoints and glossary', () => {
  const series = 'unity/mesh-basics';
  const meshBasics = ['01-procedural-grid', '02-rounded-cube', '03-cube-sphere', '04-mesh-deformation'].map((slug) => `${series}/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === series);
  assert.equal(lessons.unity[start - 1].slug, 'unity/hex-map/27-wrapping');
  assert.deepEqual(lessons.unity.slice(start, start + meshBasics.length + 1).map(({ slug }) => slug), [series, ...meshBasics]);
  assert.equal(lessons.unity[start].overview, true);
  assert.equal(checkpointNotes[series], undefined);
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of meshBasics) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    const entries = glossary.filter(({ concept }) => concept.introducedIn.unity === slug);
    assert.ok(entries.length > 0, slug);
    const inline = new Set(lessons.unity.find((page) => page.slug === slug).code
      .filter(({ kind }) => kind === 'inline').map(({ text }) => text));
    for (const { concept, pages } of entries) {
      assert.ok(pages.some((page) => page.slug === slug && page.anchor), concept.id);
      for (const spelling of concept.peek) assert.ok(inline.has(spelling), `${concept.id} ${spelling}`);
    }
  }
});

test('the five Marching Squares lessons follow Mesh Basics and connect map, checkpoints and glossary', () => {
  const series = 'unity/marching-squares';
  const marchingSquares = ['01-partitioning-space', '02-sharing-and-crossing', '03-staying-sharp', '04-erecting-walls', '05-being-colorful'].map((slug) => `${series}/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === series);
  assert.equal(lessons.unity[start - 1].slug, 'unity/mesh-basics/04-mesh-deformation');
  assert.deepEqual(lessons.unity.slice(start, start + marchingSquares.length + 1).map(({ slug }) => slug), [series, ...marchingSquares]);
  assert.equal(lessons.unity[start].overview, true);
  assert.equal(checkpointNotes[series], undefined);
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of marchingSquares) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    const entries = glossary.filter(({ concept }) => concept.introducedIn.unity === slug);
    assert.ok(entries.length > 0, slug);
    const inline = new Set(lessons.unity.find((page) => page.slug === slug).code
      .filter(({ kind }) => kind === 'inline').map(({ text }) => text));
    for (const { concept, pages } of entries) {
      assert.ok(pages.some((page) => page.slug === slug && page.anchor), concept.id);
      for (const spelling of concept.peek) assert.ok(inline.has(spelling), `${concept.id} ${spelling}`);
    }
  }
});

test('the twenty Rendering lessons follow Marching Squares and connect map, checkpoints and glossary', () => {
  const series = 'unity/rendering';
  const rendering = ['01-matrices', '02-shader-fundamentals', '03-combining-textures', '04-the-first-light', '05-multiple-lights', '06-bumpiness', '07-shadows', '08-reflections', '09-complex-materials', '10-more-complexity', '11-transparency', '12-semitransparent-shadows', '13-deferred-shading', '14-fog', '15-deferred-lights', '16-static-lighting', '17-mixed-lighting', '18-realtime-gi-probe-volumes-lod-groups', '19-gpu-instancing', '20-parallax'].map((slug) => `${series}/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === series);
  assert.equal(lessons.unity[start - 1].slug, 'unity/marching-squares/05-being-colorful');
  assert.deepEqual(lessons.unity.slice(start, start + rendering.length + 1).map(({ slug }) => slug), [series, ...rendering]);
  assert.equal(lessons.unity[start].overview, true);
  assert.equal(checkpointNotes[series], undefined);
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of rendering) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    const entries = glossary.filter(({ concept }) => concept.introducedIn.unity === slug);
    assert.ok(entries.length > 0, slug);
    const inline = new Set(lessons.unity.find((page) => page.slug === slug).code
      .filter(({ kind }) => kind === 'inline').map(({ text }) => text));
    for (const { concept, pages } of entries) {
      assert.ok(pages.some((page) => page.slug === slug && page.anchor), concept.id);
      for (const spelling of concept.peek) assert.ok(inline.has(spelling), `${concept.id} ${spelling}`);
    }
  }
});

test('the twelve Missing Semester lessons follow Advanced and connect map, checkpoints and glossary', () => {
  const series = 'missing-semester';
  const slugs = ['01-shell', '02-command-line-environment', '03-data-wrangling', '04-development-environment', '05-vim',
    '06-debugging-profiling', '07-version-control', '08-shipping-code', '09-security', '10-code-quality', '11-agentic-coding',
    '12-beyond-code'].map((slug) => `${series}/${slug}`);
  const start = lessons.path.findIndex(({ slug }) => slug === series);
  assert.equal(lessons.path[start - 1].slug, 'advanced/10-expressions-and-dynamic');
  assert.deepEqual(lessons.path.slice(start, start + slugs.length + 1).map(({ slug }) => slug), [series, ...slugs]);
  assert.equal(lessons.path[start].overview, true);
  const nodes = getKnowledgeMap().find(({ id }) => id === series).nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of slugs) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    const entries = glossary.filter(({ concept }) => concept.introducedIn.path === slug);
    assert.ok(entries.length > 0, slug);
    for (const { concept, pages } of entries) {
      assert.ok(pages.some((page) => page.slug === slug && page.anchor), concept.id);
    }
  }
  // Unity は学習パスの続きなので、シェルの概念も既習として扱われる。
  assert.ok(byPage.get('unity').prior.some(({ concept }) => concept.id === 'shell-pipe'));
});


test('search aliases point to exactly one existing record per workshop lesson', () => {
  const lessons = workshops.flatMap((group) => group.lessons);
  assert.equal(workshopAliases.size, lessons.length);
  for (const { id } of lessons) assert.ok(workshopAliases.get(id)?.trim(), id);
});

test('実習の設問と実行例を、ほかの回と同じ内容で二重に登録しない', () => {
  const practice = new Set(workshops.flatMap(({ lessons }) => lessons.map(({ page }) => page)));
  const seen = new Map();
  const cache = new Map();
  function record(page, kind, line, key) {
    const location = page.file + ':' + line;
    const previous = seen.get(kind + key);
    if (previous && (practice.has(page.slug) || practice.has(previous.slug))) {
      assert.fail(`${kind}が重複しています。 ${previous.location} / ${location}`);
    }
    seen.set(kind + key, { slug: page.slug, location });
  }
  for (const page of Object.values(lessons).flat()) {
    const runs = page.references.filter(({ kind }) => kind === 'run');
    if (practice.has(page.slug)) {
      assert.ok(page.quizPrompts.length && runs.length, `${page.slug} の設問と実行例を検査できません`);
    }
    for (const { text, line } of page.quizPrompts) {
      record(page, '設問', line, text.normalize('NFKC').replace(/\s+/gu, ''));
    }
    for (const ref of runs) {
      const { text } = loadReference(ref, page, cache);
      const lines = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('//'));
      record(page, '実行例', ref.line, lines.join('\n'));
    }
  }
});

test('each workshop has a distinct teaching link, glossary entry, map node and final checkpoint', () => {
  const first = lessons.path.findIndex(({ slug }) => slug === 'algorithms');
  assert.equal(lessons.path[first - 1].slug, 'game-patterns/19-service-locator');
  const expected = workshops.flatMap(({ slug, lessons }) => [slug, ...lessons.map(({ page }) => page)]);
  assert.deepEqual(lessons.path.slice(first).map(({ slug }) => slug), expected);
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const group of workshops) {
    const region = getKnowledgeMap().find(({ id }) => id === group.slug);
    assert.deepEqual(region.nodes.map(({ pages }) => pages[0]), group.lessons.map(({ page }) => page));
    assert.equal(checkpointNotes[group.lessons.at(-1).page]?.length, 3, group.slug);
    assert.equal(checkpointNotes[group.slug], undefined);
    for (const { page, id } of group.lessons) {
      const matches = glossary.filter(({ concept }) => concept.id === id);
      assert.equal(matches.length, 1, id);
      assert.ok(matches[0].pages.some((entry) => entry.slug === page && entry.anchor), page);
      assert.ok(byPage.has(page), page);
    }
  }
});

test('the nineteen game pattern lessons follow Missing Semester and connect map, checkpoints and glossary', () => {
  const series = 'game-patterns';
  const slugs = ['01-game-loop', '02-update-method', '03-double-buffer', '04-command', '05-state', '06-observer', '07-event-queue',
    '08-component', '09-type-object', '10-prototype', '11-subclass-sandbox', '12-bytecode',
    '13-flyweight', '14-object-pool', '15-data-locality', '16-dirty-flag', '17-spatial-partition',
    '18-singleton', '19-service-locator']
    .map((slug) => `${series}/${slug}`);
  const start = lessons.path.findIndex(({ slug }) => slug === series);
  assert.equal(lessons.path[start - 1].slug, 'missing-semester/12-beyond-code');
  assert.deepEqual(lessons.path.slice(start, start + slugs.length + 1).map(({ slug }) => slug), [series, ...slugs]);
  assert.equal(lessons.path[start].overview, true);
  assert.equal(lessons.path[start + slugs.length + 1].slug, 'algorithms');
  const nodes = getKnowledgeMap().find(({ id }) => id === series).nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of slugs) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    const entries = glossary.filter(({ concept }) => concept.introducedIn.path === slug);
    assert.ok(entries.length > 0, slug);
    for (const { concept, pages } of entries) {
      assert.ok(pages.some((page) => page.slug === slug && page.anchor), concept.id);
    }
  }
  // 第3回は、第1回と第2回で学んだ概念の上に立つ。Unity も学習パスの続きなので、パターンを既習として扱う。
  assert.ok(byPage.get(slugs[2]).prior.some(({ concept }) => concept.id === 'update-order'));
  // 第7回は、第6回の観察者(その場で知らせる)と比べながら進む。
  assert.ok(byPage.get(slugs[6]).prior.some(({ concept }) => concept.id === 'observer'));
  // 第10回は第9回の型オブジェクトと比べ、第12回は第9回の「動きは名前で選ぶ」を広げる。
  assert.ok(byPage.get(slugs[9]).prior.some(({ concept }) => concept.id === 'type-object'));
  assert.ok(byPage.get(slugs[11]).prior.some(({ concept }) => concept.id === 'type-behavior'));
  // 第13回は第9回の型オブジェクトと比べ、第15回は第8回の部品を種類ごとの配列にする。
  assert.ok(byPage.get(slugs[12]).prior.some(({ concept }) => concept.id === 'type-object'));
  assert.ok(byPage.get(slugs[14]).prior.some(({ concept }) => concept.id === 'component-pattern'));
  // 第19回は第18回のシングルトンと、そこで見た引数で渡す形と比べる。
  assert.ok(byPage.get(slugs[18]).prior.some(({ concept }) => concept.id === 'singleton'));
  assert.ok(byPage.get(slugs[18]).prior.some(({ concept }) => concept.id === 'pass-in'));
  assert.ok(byPage.get('unity').prior.some(({ concept }) => concept.id === 'double-buffer'));
  assert.ok(byPage.get('unity').prior.some(({ concept }) => concept.id === 'event-queue'));
  assert.ok(byPage.get('unity').prior.some(({ concept }) => concept.id === 'bytecode'));
  assert.ok(byPage.get('unity').prior.some(({ concept }) => concept.id === 'spatial-partition'));
});

test('the seven Advanced Rendering lessons follow Rendering and connect map, checkpoints and glossary', () => {
  const series = 'unity/advanced-rendering';
  const advanced = ['01-flat-and-wireframe-shading', '02-tessellation', '03-surface-displacement', '04-bloom', '05-depth-of-field',
    '06-fxaa', '07-triplanar-mapping']
    .map((slug) => `${series}/${slug}`);
  const start = lessons.unity.findIndex(({ slug }) => slug === series);
  assert.equal(lessons.unity[start - 1].slug, 'unity/rendering/20-parallax');
  assert.deepEqual(lessons.unity.slice(start, start + advanced.length + 1).map(({ slug }) => slug), [series, ...advanced]);
  assert.equal(lessons.unity[start].overview, true);
  assert.equal(checkpointNotes[series], undefined);
  const nodes = getKnowledgeMap().find(({ id }) => id === 'unity').nodes;
  const glossary = regions.flatMap(({ entries }) => entries);
  for (const slug of advanced) {
    assert.ok(byPage.has(slug), slug);
    assert.equal(nodes.filter(({ pages }) => pages.includes(slug)).length, 1, slug);
    assert.equal(checkpointNotes[slug].length, 3, slug);
    const entries = glossary.filter(({ concept }) => concept.introducedIn.unity === slug);
    assert.ok(entries.length > 0, slug);
    const inline = new Set(lessons.unity.find((page) => page.slug === slug).code
      .filter(({ kind }) => kind === 'inline').map(({ text }) => text));
    for (const { concept, pages } of entries) {
      assert.ok(pages.some((page) => page.slug === slug && page.anchor), concept.id);
      for (const spelling of concept.peek) assert.ok(inline.has(spelling), `${concept.id} ${spelling}`);
    }
  }
});
