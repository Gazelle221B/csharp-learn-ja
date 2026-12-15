import { chapters, placementIndex, placementStages, stages, solutionFor, type DrillQuestion, type DrillStage } from '../data/drill/index.mjs';
import { beginSheet, getRecord, markHelp, plan, questionNumber, sheetSize, solve, stageTotal, variantCount } from './drill-model.mjs';
import { action, actions, checkWithRunner, el, learnMore, paper, program, question, strip } from './drill-controls';
import { drillStore } from './drill-store';
import { pageHref } from './page-href';
import { addDays, localDay } from './review-model.mjs';

const number = (n: number) => String(n).padStart(2, '0');
const setName = (sheets: number) => `第${sheets % variantCount + 1}組`;
const stamp = (day: string) => day.slice(5).replace('-', '/');

export function setupDrill(root: HTMLElement) {
  const work = root.querySelector<HTMLElement>('[data-workbench]')!;
  const overview = root.querySelector<HTMLElement>('[data-drill-overview]')!;
  const notice = root.querySelector<HTMLElement>('[data-tab-notice]')!;
  const warning = root.querySelector<HTMLElement>('[data-storage-warning]')!;
  const mapHeading = root.querySelector<HTMLElement>('#drill-map-title')!;
  const store = drillStore((message) => {
    notice.textContent = message;
    notice.hidden = false;
    if (!['placement', 'suggestion', 'print'].includes(work.dataset.view ?? '')) showHome(undefined, false);
  }, warning);

  function open(view: string, label: string, move = true) {
    work.dataset.view = view;
    work.setAttribute('aria-label', label);
    work.replaceChildren();
    overview.hidden = view !== 'home';
    if (move) notice.hidden = true;
  }

  function focus(el: HTMLElement = work) {
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function heading(stage: DrillStage, eyebrow: string) {
    work.dataset.step = String(stage.id);
    const top = el('div', '', 'drill-heading');
    const title = el('h2', stage.title);
    const name = el('div');
    name.append(el('p', eyebrow, 'drill-kicker'), title);
    top.append(el('span', number(stage.id), 'drill-numeral'), name);
    work.append(top);
  }

  function updateMap(current: number) {
    const book = store.book;
    const { due, passed } = plan(book, localDay());
    overview.querySelector('[data-drill-total]')!.textContent = `合格 ${passed} / ${stageTotal}`;
    for (const group of overview.querySelectorAll<HTMLElement>('.drill-chapter')) {
      let count = 0;
      let isCurrent = false;
      for (const link of group.querySelectorAll<HTMLAnchorElement>('[data-stage-link]')) {
        const id = Number(link.dataset.stageLink);
        const item = getRecord(book, id);
        const station = group.querySelector<HTMLElement>(`[data-station="${id}"]`)!;
        station.textContent = item.level ? '✓' : String(id);
        station.classList.toggle('drill-done', item.level > 0);
        station.classList.toggle('drill-due', due.includes(id));
        station.classList.toggle('drill-at', id === current);
        if (item.level) count++;
        if (id === current) isCurrent = true;
        if (id === current) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
        link.querySelector('[data-stage-status]')!.textContent =
          item.solved || item.help ? `${item.solved + 1}問目から` : item.retry ? 'もう1組' :
          due.includes(id) ? '復習' : item.level ? '✓ 合格' : '見本へ';
      }
      group.querySelector<HTMLElement>('.drill-current')!.hidden = !isCurrent;
      group.querySelector('[data-chapter-total]')!.textContent = `5段階のうち${count}段階に合格`;
    }
  }

  function showHome(selected?: number, move = true) {
    const book = store.book;
    const date = localDay();
    const { due, id: suggestion, passed } = plan(book, date);
    const id = selected ?? suggestion;
    const record = getRecord(book, id);
    const stage = stages[id - 1];
    const resume = record.solved > 0 || record.help > 0;
    const mode = resume ? '続き' : record.retry ? 'もう一度' : due.includes(id) ? '今日の復習' :
      record.level ? 'おさらい' : '見本';
    open('home', '練習する段階', move);
    heading(stage, `${mode}　·　${setName(record.sheets)}`);
    const sample = stage.make(0);
    const explanation = el('details', '', 'drill-explanation');
    explanation.append(el('summary', resume ? '見本を見る' : '見本を詳しく見る'));
    if (resume) {
      explanation.append(el('p', stage.intro), program(sample.code), el('p', '表示　' + sample.answer));
      work.append(strip(record.solved, record.help), el('p', `5問のうち${record.solved}問が終わっています。`));
    } else {
      const example = el('div', '', 'drill-sample');
      example.append(program(sample.code));
      const result = el('div', '', 'drill-result');
      result.append(el('span', '表示'), el('samp', sample.answer));
      example.append(result);
      work.append(el('p', stage.intro), example);
    }
    explanation.append(el('p', sample.why), checkWithRunner(sample));
    const start = action(resume ? `${record.solved + 1}問目から再開` : record.retry ? '別の5問を始める' :
      due.includes(id) ? '復習の5問を始める' : '5問を始める', () => begin(id), true);
    start.dataset.drillStart = '';
    const place = action('開始位置を探す', () => checkPosition(placementStages));
    place.dataset.placement = '';
    const main = actions(start, place);
    work.append(main, explanation);
    if (id !== suggestion) {
      work.append(action(`予定の段階${suggestion}に戻る`, () => showHome()));
    }
    const print = action('紙で解く', () => {
      open('print', '練習用紙');
      work.append(paper(stage, record, () => showHome(id)));
      focus();
    });
    print.dataset.drillPaper = '';
    work.append(actions(learnMore(stage), print, action('地図から選ぶ', () => focus(mapHeading))));
    if (passed || book.active || Object.keys(book.days).length) {
      const info = el('p', '', 'drill-note');
      const sets = Array.from({ length: 7 }, (_, index) => book.days[addDays(date, -index)] ?? 0)
        .reduce((sum, count) => sum + count, 0);
      const dueInfo = due.length ? `　見直す段階 ${due.length}つ` : '';
      info.textContent = `今日 ${book.days[date] ?? 0}組　直近7日 ${sets}組${dueInfo}`;
      work.append(info);
    }
    updateMap(id);
    if (move) focus();
  }

  function begin(id: number) {
    if (store.save(beginSheet(store.book, id))) showQuestion();
  }

  function showQuestion() {
    const { book } = store;
    const id = book.active;
    const record = getRecord(book, id);
    const stage = stages[id - 1];
    const q = stage.make(questionNumber(record));
    const position = record.solved + 1;
    open('question', `練習 ${position}問目`);
    heading(stage, `${setName(record.sheets)}　·　${position} / ${sheetSize} 問`);
    const form = question(q, {
      helped: !!(record.help & (1 << record.solved)),
      assist: () => store.save(markHelp(store.book)),
      correct: () => {
        const help = getRecord(store.book, id).help;
        if (store.save(solve(store.book, localDay()))) showFeedback(stage, q, position, help);
      },
    });
    const stop = action('ここで休む', () => showHome(id));
    stop.dataset.drillPause = '';
    work.append(strip(record.solved, record.help), form, actions(stop, learnMore(stage)));
    focus();
  }

  function showFeedback(stage: DrillStage, q: DrillQuestion, position: number, help: number) {
    const finished = position === sheetSize;
    const corrected = !!(help & (1 << (position - 1)));
    const label = corrected ? '見直して正解です' : '正解です';
    open('answer', label);
    heading(stage, `${position} / ${sheetSize} 問`);
    work.append(strip(position, help));
    const verdict = el('h3', `${label}　${q.answer}`, 'drill-good');
    const next = action(finished ? '5問の結果を見る' : '次の問題へ', () => {
      if (finished) showResult(stage, help);
      else showQuestion();
    }, true);
    next.dataset.drillNext = '';
    work.append(verdict, el('p', q.why), actions(next, action('ここで休む', () => showHome())),
      program(solutionFor(q)), checkWithRunner(q));
    focus();
  }

  function showResult(stage: DrillStage, help: number) {
    const date = localDay();
    const book = store.book;
    const record = getRecord(book, stage.id);
    const onOwn = sheetSize - [...help.toString(2)].filter((bit) => bit === '1').length;
    const { passed, id, due } = plan(book, date);
    open('result', '5問の結果');
    heading(stage, `${setName(record.sheets - 1)}　·　5問の結果`);
    const report = el('h3', help ? '5問とも解けました' : '5問とも自力で正解です', 'drill-good');
    work.append(report, strip(sheetSize, help), el('p', `✓ 自力で正解 ${onOwn}問　↻ 見直して正解 ${sheetSize - onOwn}問`));
    const full = passed === stageTotal;
    if (help) {
      work.append(el('p', '見直した問題がありました。次は同じ段階の別の組で、ヒントなしで解けるか試しましょう。'));
    } else {
      work.append(el('p', full ? '50段階すべてに合格しました！' : `これまでに ${passed} / ${stageTotal} 段階に合格しました。`));
      work.append(el('p', record.due
        ? `この段階の次の復習は${record.due === addDays(date, 1) ? '明日' : stamp(record.due)}です。`
        : 'この段階は3回の復習も終わりました。'));
    }
    const finish = action('今日はここまで', () => showHome(), true);
    finish.dataset.drillFinish = '';
    const row = actions(finish);
    if (help) {
      row.append(action('別の5問を解く', () => begin(stage.id)));
      if (stage.id > 1) row.append(action('一つ前の段階に戻る', () => showHome(stage.id - 1)));
    } else if (!full || due.length) {
      row.append(action(`段階${id}${due.includes(id) ? 'を復習' : 'へ進む'}`, () => showHome(id)));
    } else {
      row.append(action('おさらいを選ぶ', () => { showHome(); focus(mapHeading); }));
    }
    work.append(row, learnMore(stage));
    focus();
  }

  function checkPosition(probes: DrillStage[], index = 0) {
    const groupOnly = probes.length === 5;
    const stage = probes[index];
    const q = stage.make(placementIndex);
    open('placement', '開始位置の確認');
    work.append(el('p', `開始位置の確認　${index + 1} / 最大${probes.length}問`, 'drill-kicker'),
      el('h2', 'できるところから始めましょう'),
      el('p', '「まだ分からない」で止められます。確認の点数は記録しません。', 'drill-note'));
    function propose(missed: boolean, wrong = false) {
      const id = missed ? (groupOnly ? stage.id : stage.id - 4) : Math.min(stageTotal, stage.id + 1);
      const chosen = stages[id - 1];
      open('suggestion', 'おすすめの開始位置');
      heading(chosen, 'おすすめの開始位置');
      if (wrong) work.append(el('p', `確認問題の答えは「${q.answer}」でした。`));
      work.append(el('p', missed ? 'ここからなら、一つずつ確かめられます。' :
        stage.id === stageTotal ? '最後まで解けました。仕上げの5問に挑戦できます。' : 'この章の5問を解けました。次の章に進めます。'));
      const choose = () => {
        if (store.save({ ...store.book, next: id, active: 0 })) showHome(id);
      };
      work.append(actions(action('この段階を選ぶ', choose, true),
        action('自分で選ぶ', () => { showHome(); focus(mapHeading); })));
      if (missed) {
        const details = el('details', '', 'drill-explanation');
        details.append(el('summary', '確認問題の解き方'), program(q.code), el('p', q.why), learnMore(stage));
        details.open = wrong;
        work.append(details);
      }
      focus();
    }
    work.append(question(q, {
      stop: (wrong) => propose(true, wrong),
      correct: () => {
        if (index + 1 === probes.length) propose(false);
        else checkPosition(probes, index + 1);
      },
    }), actions(action('確認をやめる', () => showHome())));
    focus();
  }

  for (const link of overview.querySelectorAll<HTMLAnchorElement>('[data-stage-link]')) {
    const id = Number(link.dataset.stageLink);
    link.href = `${pageHref('drill')}?step=${id}#practice`;
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.altKey || e.shiftKey || e.ctrlKey) return;
      e.preventDefault();
      showHome(id);
    });
  }
  for (const check of overview.querySelectorAll<HTMLButtonElement>('[data-check-chapter]')) {
    check.hidden = false;
    const group = chapters.find((c) => c.stages[0].id === Number(check.dataset.checkChapter))!;
    check.addEventListener('click', () => checkPosition(group.stages));
  }
  const requested = Number(new URL(location.href).searchParams.get('step'));
  const specified = Number.isInteger(requested) && requested >= 1 && requested <= stageTotal;
  showHome(specified ? requested : undefined, false);
  if (specified) {
    const url = new URL(location.href);
    url.searchParams.delete('step');
    history.replaceState(history.state, '', url);
  }

  let lastDay = localDay();
  function onReturn() {
    if (lastDay === localDay()) return;
    lastDay = localDay();
    if (work.dataset.view === 'home') showHome(undefined, false);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) onReturn(); });
  window.addEventListener('pageshow', onReturn);
  window.addEventListener('focus', onReturn);
  window.setInterval(onReturn, 60_000);
}
