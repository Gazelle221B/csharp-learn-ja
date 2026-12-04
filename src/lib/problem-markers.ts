import { onProgressChange, readProgress } from './progress';

function update() {
  const { problems } = readProgress();
  for (const marker of document.querySelectorAll<HTMLElement>('[data-problem-complete]')) {
    marker.hidden = problems[marker.dataset.problemComplete!] !== true;
  }
}

update();
onProgressChange(update);
