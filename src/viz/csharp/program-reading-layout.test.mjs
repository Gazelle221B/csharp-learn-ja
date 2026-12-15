// 狭い画面と文字 200% で、古い書き方を読む図の文字が切れず、重ならず、列がつぶれないことと、行番号の濃さを確かめます。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { evaluateSample, inspectPage } from '../../../tools/readability-model.mjs';
import { findProblems, openScreen, screens, withBrowser } from '../systems/layout-check.mjs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const styles = (source) => [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css).join('\n').replace(/:global\(([^)]*)\)/g, '$1');
const markup = (source) => /\n(<figure[\s\S]*<\/figure>)/.exec(source)[1];

test('ArrayList の棚と、入れ子の囲みの図は、狭い画面と文字 200% に収まる', async () => {
  const shelf = read('program-reading-shelf.astro');
  const map = read('program-reading-map.astro');
  const start = JSON.parse(/const start = (\[.*\]);/.exec(map)[1].replaceAll("'", '"'));
  const figures = {
    shelf: [shelf, markup(shelf).replace('{summary}', '""')],
    map: [map, markup(map).replace('{summary}', '""').replaceAll('{start.map((text) => <li>{text}</li>)}', start.map((text) => `<li>${text}</li>`).join(''))],
  };
  await withBrowser(async (browser) => {
    for (const [label, [source, html]] of Object.entries(figures)) {
      assert.doesNotMatch(html, /\{/, `${label}: 置き換えていない式があります`);
      for (const screen of screens) {
        const page = await openScreen(browser, screen, styles(source));
        assert.deepEqual(await findProblems(page, [{ label: `${label} ${screen.name}`, html }]), []);
        await page.close();
      }
    }
  });
});

test('動かす図は、どの選択肢のどの段階でも狭い画面と文字 200% に収まり、暗い画面の行番号も読める', async (t) => {
  // 図の部品は拡張子なしの import を使うので、Vite でメモリー上に 1 本へまとめます。
  const { output } = (await build({
    configFile: false, logLevel: 'silent', publicDir: false, root: fileURLToPath(new URL('.', import.meta.url)),
    build: { write: false, minify: false, lib: { entry: fileURLToPath(new URL('program-reading-client.ts', import.meta.url)), formats: ['iife'], name: 'programReading' } },
  }))[0];
  const script = output.find(({ type }) => type === 'chunk').code;
  const css = output.filter(({ fileName }) => fileName.endsWith('.css')).map(({ source }) => source).join('\n');
  assert.match(css, /\.viz-player/);
  const figureCss = styles(read('program-reading-figure.astro'));
  const code = (name) => readFileSync(new URL(`../../../code/oop/09-namespaces/${name}.cs`, import.meta.url), 'utf8');
  const sources = [{ label: 'Main を書く形', caller: 'Main', code: code('entry-main') }, { label: '短い形', caller: '直接書いた文', code: code('entry-short') }];

  const mount = async (page, kind, theme = 'light') => {
    await page.addScriptTag({ content: `${script}\nwindow.programReading = programReading;` });
    await page.evaluate(({ kind, sources, theme }) => {
      document.documentElement.dataset.theme = theme;
      document.querySelector('main').innerHTML = '<figure class="pr-figure"><program-reading-figure><div></div></program-reading-figure></figure>';
      window.programReading.mountFigure(document.querySelector('program-reading-figure > div'),
        { reducedMotion: true, getTheme: () => theme, onThemeChange: () => () => {} }, kind, sources);
    }, { kind, sources, theme });
  };
  const choose = (page, values) => page.evaluate((selected) => document.querySelectorAll('select').forEach((select, index) => {
    select.selectedIndex = selected[index];
    select.dispatchEvent(new Event('change'));
  }), values);
  // 枚数は 1 桁と 2 桁だけ、ほかの選択肢はすべて試します。
  const cases = { trace: [[0, 9], [0, 1]], object: [[0, 1, 2], [0, 1, 2]], nullable: [[0, 1], [0, 1, 2]] };

  await withBrowser(async (browser) => {
    for (const [kind, [first, second]] of Object.entries(cases)) for (const screen of screens) {
      await t.test(`${kind} ${screen.name}`, async () => {
        const page = await openScreen(browser, screen, css + figureCss);
        await mount(page, kind);
        for (const values of first.flatMap((a) => second.map((b) => [a, b]))) {
          await choose(page, values);
          const next = page.getByRole('button', { name: '次の段階へ' });
          for (let step = 1; ; step++) {
            assert.deepEqual(await findProblems(page, [{ label: `選択 ${values} の ${step} 段目` }]), []);
            if (await next.isDisabled()) break;
            await next.evaluate((button) => button.click());
          }
        }
        await page.close();
      });
    }

    // 色は、サイトの暗い画面と同じ値(Starlight の既定と site.css)で比べます。
    const dark = `:root{--sl-color-gray-2:hsl(224,6%,77%);--sl-color-gray-3:hsl(224,6%,56%);--sl-color-text:var(--sl-color-gray-2);
      --sl-color-bg:hsl(224,10%,10%);--sl-color-bg-nav:hsl(224,14%,16%);--sl-color-accent:#9e85ff}body{background:var(--sl-color-bg);color:var(--sl-color-text)}`;
    const page = await openScreen(browser, screens[2], css + figureCss + dark);
    await mount(page, 'trace', 'dark');
    const sample = { width: 375, height: 800, scale: 1, touch: true, ...await page.evaluate(inspectPage) };
    assert.ok(sample.texts.some(({ selector }) => selector.endsWith('.pr-number')));
    assert.deepEqual(evaluateSample(sample).filter(({ rule }) => rule === 'contrast'), []);
  });
});
