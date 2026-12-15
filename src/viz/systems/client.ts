/**
 * 図の操作欄(form)を読み、値が変わるたびに描き直す。
 * 最初の絵はサーバー側で同じ関数から作ってあるので、読み込み前でも見られる。
 */
export function bindFigure(root: HTMLElement, read: (data: FormData) => void, draw: () => void) {
  const form = root.querySelector<HTMLFormElement>('form')!;
  const refresh = () => {
    read(new FormData(form));
    for (const input of form.querySelectorAll<HTMLInputElement>('input[type="range"]')) {
      const output = form.querySelector(`output[data-for="${input.name}"]`);
      if (output) output.textContent = input.value;
    }
    draw();
  };
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', refresh);
  refresh();
  return { form, refresh };
}

export const part = <T extends Element = HTMLElement>(root: HTMLElement, name: string) =>
  root.querySelector<T>(`[data-part="${name}"]`)!;
