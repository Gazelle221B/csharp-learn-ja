import { commandHint, sameCommand } from './shell-model.mjs';

let instance = 0;

export function mountShell(figure: HTMLElement) {
  const steps = [...figure.querySelectorAll<HTMLElement>('[data-goal]')];
  const toggle = figure.querySelector<HTMLButtonElement>('[data-type]')!;
  const form = figure.querySelector<HTMLFormElement>('form')!;
  const prompt = form.querySelector<HTMLElement>('[data-prompt]')!;
  const goal = form.querySelector<HTMLElement>('[data-task]')!;
  const input = form.querySelector('input')!;
  const submit = form.querySelector('button')!;
  const status = form.querySelector<HTMLElement>('[role=status]')!;
  const output = form.querySelector<HTMLElement>('[data-step-output]')!;
  const answer = form.querySelector<HTMLElement>('[data-answer]')!;
  const caption = figure.querySelector('figcaption')!;
  goal.id = 'shell-task-' + ++instance;
  input.setAttribute('aria-describedby', goal.id);
  submit.setAttribute('aria-describedby', goal.id);
  let index = 0;
  let tries = 0;

  function showStep() {
    const step = steps[index];
    input.value = '';
    tries = 0;
    answer.hidden = true;
    answer.textContent = '';
    if (!step) {
      goal.textContent = '';
      prompt.hidden = submit.hidden = true;
      status.textContent = '✓ 最後まで進みました。';
      toggle.focus({ preventScroll: true });
      return;
    }
    goal.textContent = (index + 1) + ' / ' + steps.length + '　' + step.dataset.goal;
    const skip = step.hasAttribute('data-skip');
    prompt.hidden = skip;
    submit.hidden = false;
    submit.textContent = skip ? '次へ' : '実行';
    status.textContent = (index ? '✓ 確認しました。次は ' + goal.textContent : '')
      + (skip ? 'この手順は「次へ」で記録を見ます。' : '');
    if (!skip) prompt.querySelector('span')!.textContent = step.querySelector('.shell-prompt')!.textContent;
    (skip ? submit : input).focus();
  }

  toggle.addEventListener('click', () => {
    const start = form.hidden;
    index = 0;
    output.textContent = '';
    for (const step of steps) step.hidden = start;
    caption.hidden = start;
    form.hidden = !start;
    toggle.textContent = start ? '記録に戻る' : '自分で打つ';
    toggle.setAttribute('aria-expanded', String(start));
    if (start) showStep();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const step = steps[index];
    if (!step) return;
    const cmd = step.querySelector('.shell-command')!.textContent!;
    if (!step.hasAttribute('data-skip') && !sameCommand(input.value, cmd)) {
      status.textContent = '記録したコマンドと違います。' + (++tries === 1 ? commandHint(cmd) : '下の答えを確かめてください。');
      if (tries > 1) {
        answer.hidden = false;
        answer.textContent = cmd;
      }
      input.focus();
      return;
    }
    step.hidden = false;
    output.textContent = step.querySelector('.shell-output')?.textContent ?? '';
    index++;
    showStep();
    form.scrollIntoView({ block: 'nearest' });
  });
}
