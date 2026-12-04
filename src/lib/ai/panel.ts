import { micromark } from 'micromark';
import { gfm, gfmHtml } from 'micromark-extension-gfm';
import { normalizeBaseURL, PRESETS, type AIProtocol, type AISettings } from './config';
import { getEditorContext, type EditorContext } from './editor-context';
import { assembleQuestion, systemPrompt } from './context.mjs';
import { CONNECTION_ERROR, errorMessage } from './errors';
import { getSelectedText, readPageContext } from './page-context';
import { listModels, sendMessage, type AIMessage } from './provider';
import { DEFAULT_MAX_TOKENS, deleteSavedKey, loadSettings, requiresKey, sameConnection, saveSettings } from './settings';
import { isSiteURL } from '../return-model.mjs';
import markup from './panel.html?raw';
import css from './panel.css?inline';

const markdownOptions = { extensions: [gfm()], htmlExtensions: [gfmHtml()] };
const loadFailure = 'ブラウザに保存できませんでした。このページを開いている間は使えます。';
const ollamaHelp = 'https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama';

function showMessage(element: HTMLElement, message = '') {
  element.textContent = message;
  element.hidden = !message;
  if (message === CONNECTION_ERROR) {
    const link = document.createElement('a');
    link.href = ollamaHelp;
    link.textContent = 'Ollama の設定手順';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    element.append(' ', link);
  }
}

function hideKey(text: string, key: string) {
  if (!key) return text;
  return text.replaceAll(key, '（キーを非表示）').replaceAll(encodeURIComponent(key), '（キーを非表示）');
}

function renderMarkdown(element: HTMLElement, text: string, key: string) {
  const template = document.createElement('template');
  template.innerHTML = micromark(hideKey(text, key), markdownOptions);
  // Keep Markdown from requesting an external image as soon as it is displayed.
  for (const image of template.content.querySelectorAll('img')) image.replaceWith(image.alt);
  for (const link of template.content.querySelectorAll('a')) {
    if (key && hideKey(link.getAttribute('href') ?? '', key) !== link.getAttribute('href')) link.removeAttribute('href');
    const href = link.getAttribute('href') ?? '';
    if (!href.trim()) continue;
    const destination = URL.canParse(href, location.href) ? new URL(href, location.href) : undefined;
    const internal = destination && isSiteURL(destination.href, new URL(import.meta.env.BASE_URL, location.origin).href);
    link.target = internal ? '_self' : '_blank';
    if (internal) link.dataset.navDetour = '';
    link.rel = 'noopener noreferrer';
  }
  element.replaceChildren(template.content);
}

function createPanel(launcher: HTMLButtonElement) {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const dialog = document.createElement('dialog');
  dialog.className = 'ai-panel';
  dialog.setAttribute('aria-labelledby', 'ai-panel-title');
  dialog.innerHTML = markup;
  document.body.append(dialog);

  const find = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const settingsForm = find<HTMLFormElement>('[data-ai-settings]');
  const preset = find<HTMLSelectElement>('#ai-preset');
  const base = find<HTMLInputElement>('#ai-base');
  const protocol = find<HTMLSelectElement>('#ai-protocol');
  const model = find<HTMLInputElement>('#ai-model');
  const key = find<HTMLInputElement>('#ai-key');
  const rememberInput = find<HTMLInputElement>('#ai-remember');
  const max = find<HTMLInputElement>('#ai-max-tokens');
  const maxSettings = find<HTMLDetailsElement>('[data-ai-max-settings]');
  const modelList = find<HTMLDataListElement>('#ai-models');
  const modelButton = find<HTMLButtonElement>('[data-ai-model-list]');
  const modelStatus = find('#ai-model-status');
  const settingsStatus = find('[data-ai-settings-status]');
  const cancelSettings = find<HTMLButtonElement>('[data-ai-cancel-settings]');
  const showKey = find<HTMLButtonElement>('[data-ai-show-key]');
  const chat = find('[data-ai-chat]');
  const chatTitle = find('[data-ai-chat-title]');
  const thread = find('[data-ai-thread]');
  const compose = find<HTMLFormElement>('[data-ai-compose]');
  const question = find<HTMLTextAreaElement>('#ai-question');
  const send = find<HTMLButtonElement>('[data-ai-send]');
  const stop = find<HTMLButtonElement>('[data-ai-stop]');
  const editSettings = find<HTMLButtonElement>('[data-ai-edit-settings]');
  const clear = find<HTMLButtonElement>('[data-ai-clear]');
  const quickQuestions = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-ai-question]'));
  const requestStatus = find('[data-ai-request-status]');
  const requestError = find('[data-ai-request-error]');
  const pageTitle = document.querySelector('h1')?.textContent?.trim() || document.title;

  let { settings, remember } = loadSettings();
  let activeSend: AbortController | undefined;
  let activeList: AbortController | undefined;
  let history: AIMessage[] = [];
  let previousEditor: EditorContext | null | undefined;
  let selected = '';

  preset.replaceChildren(...PRESETS.map((item) => new Option(item.name, item.id)));
  chatTitle.textContent = `このページ: ${pageTitle}`;

  function fieldError(field: HTMLInputElement, message = '') {
    showMessage(find(`#${field.id}-error`), message);
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function validateField(field: HTMLInputElement, message: string) {
    fieldError(field, message);
    if (message) {
      if (field === max) maxSettings.open = true;
      field.focus();
    }
    return !message;
  }

  function readForm(listOnly = false): AISettings | undefined {
    const apiKey = key.value.trim();
    let baseURL: string;
    try {
      baseURL = normalizeBaseURL(base.value);
    } catch (error) {
      validateField(base, errorMessage(error));
      return;
    }
    if (!validateField(base, hideKey(baseURL, apiKey) !== baseURL ? 'キーは Base URL に入れず、API キー欄に入力してください。' : '')) return;
    const connection = { baseURL, protocol: protocol.value as AIProtocol };
    if (!validateField(key, !apiKey && requiresKey(connection) ? 'この接続先の API キーを入力してください。' : '')) return;
    // Model and reply length are irrelevant to fetching the list.
    if (listOnly) return { ...connection, model: '', apiKey, maxTokens: DEFAULT_MAX_TOKENS };
    const modelName = model.value.trim();
    if (!modelName || hideKey(modelName, apiKey) !== modelName) {
      model.setAttribute('aria-invalid', 'true');
      showMessage(modelStatus, !modelName ? 'モデル名を入力するか、一覧から選んでください。' : 'API キーは API キー欄に入力してください。');
      model.focus();
      return;
    }
    const maxTokens = connection.protocol === 'anthropic' ? max.valueAsNumber : settings?.maxTokens ?? DEFAULT_MAX_TOKENS;
    if (!validateField(max, !Number.isSafeInteger(maxTokens) || maxTokens < 1 ? '1 以上の整数を入力してください。' : '')) return;
    return { ...connection, model: modelName, apiKey, maxTokens };
  }

  function maskKey() {
    key.type = 'password';
    showKey.textContent = 'キーを表示';
  }

  function resetModelList() {
    activeList?.abort();
    activeList = undefined;
    modelButton.disabled = false;
    modelList.replaceChildren();
    showMessage(modelStatus);
  }

  function isConfigured() {
    return settings && (settings.apiKey || !requiresKey(settings));
  }

  function showSettings() {
    preset.value = PRESETS.find((item) => settings && sameConnection(settings, item))?.id ?? 'custom';
    base.value = settings?.baseURL ?? '';
    protocol.value = settings?.protocol ?? 'openai';
    maxSettings.hidden = protocol.value !== 'anthropic';
    model.value = settings?.model ?? '';
    key.value = settings?.apiKey ?? '';
    rememberInput.checked = remember;
    max.value = String(settings?.maxTokens ?? DEFAULT_MAX_TOKENS);
    maskKey();
    resetModelList();
    for (const field of [base, key, max]) fieldError(field);
    model.removeAttribute('aria-invalid');
    showMessage(settingsStatus);
    cancelSettings.hidden = !isConfigured();
    chat.hidden = true;
    settingsForm.hidden = false;
    find('.ai-settings-fields').scrollTop = 0;
    find('[data-ai-settings-title]').focus();
  }

  function refreshChat() {
    const busy = Boolean(activeSend);
    const hasError = getEditorContext()?.hasError ?? false;
    for (const button of quickQuestions) {
      button.disabled = busy || (button.dataset.aiQuestion === 'error' && !hasError);
      if (button.dataset.aiQuestion === 'selection') button.hidden = !selected;
    }
    find('#ai-error-hint').hidden = hasError;
    send.disabled = busy || !question.value.trim();
    stop.hidden = !busy;
    stop.disabled = activeSend?.signal.aborted ?? false;
    editSettings.disabled = busy;
    clear.disabled = busy || (!thread.childElementCount && !question.value);
  }

  function resizeQuestion() {
    if (!dialog.open || chat.hidden) return;
    question.style.height = '';
    question.style.height = `${question.scrollHeight + question.offsetHeight - question.clientHeight}px`;
  }

  function showChat() {
    if (!settings) return;
    maskKey();
    key.value = '';
    resetModelList();
    const host = new URL(settings.baseURL).hostname;
    find('[data-ai-destination]').textContent = `質問・ページ本文・あなたのコード・実行結果を、${host} に送ります。キーも同じ接続先へ送ります。`;
    settingsForm.hidden = true;
    chat.hidden = false;
    resizeQuestion();
    refreshChat();
    chatTitle.focus();
  }

  function clearConversation() {
    history = [];
    previousEditor = undefined;
    thread.replaceChildren();
    question.value = '';
    resizeQuestion();
    showMessage(requestStatus);
    showMessage(requestError);
    refreshChat();
  }

  function appendTurn(label: string, content: HTMLElement) {
    const article = document.createElement('article');
    const heading = document.createElement('h4');
    heading.textContent = label;
    article.append(heading, content);
    thread.append(article);
    thread.scrollTop = thread.scrollHeight;
  }

  async function ask(prompt: string, selection = '') {
    if (!settings || activeSend || !prompt.trim()) return;
    const connection = settings;
    const controller = new AbortController();
    activeSend = controller;
    const editor = getEditorContext();
    const displayQuestion = document.createElement('p');
    displayQuestion.className = 'ai-user-text';
    displayQuestion.textContent = hideKey(prompt, connection.apiKey);
    appendTurn('あなた', displayQuestion);
    const reply = document.createElement('div');
    reply.className = 'ai-reply';
    reply.dataset.aiReply = '';
    showMessage(requestError);
    showMessage(requestStatus, '考え中…');
    refreshChat();
    if (dialog.open) stop.focus({ preventScroll: true });

    let text = '';
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (!text || activeSend !== controller) return;
      const stickToEnd = !reply.isConnected || thread.scrollHeight - thread.scrollTop - thread.clientHeight < 48;
      if (!reply.isConnected) appendTurn('AI', reply);
      renderMarkdown(reply, text, connection.apiKey);
      if (stickToEnd) thread.scrollTop = thread.scrollHeight;
    };

    try {
      const material = selection ? `${prompt}\n\n選んだ部分（資料）\n${selection}` : prompt;
      const page = previousEditor === undefined ? readPageContext() : undefined;
      const userMessage: AIMessage = { role: 'user', content: assembleQuestion(material, page, editor, previousEditor) };
      const result = await sendMessage(connection, [...history, userMessage], systemPrompt, (part) => {
        if (controller.signal.aborted || activeSend !== controller) return;
        if (!text) showMessage(requestStatus, '回答を受信中…');
        text += part;
        if (!frame) frame = requestAnimationFrame(draw);
      }, controller.signal);
      if (activeSend !== controller) return;
      if (controller.signal.aborted) {
        showMessage(requestStatus, '中止しました。');
      } else {
        const content = result.assistant.content;
        const hasContent = typeof content === 'string' ? Boolean(content.trim()) : content.length > 0;
        if (!result.incomplete && hasContent) {
          history.push(userMessage, result.assistant);
          previousEditor = editor ?? null;
        }
        showMessage(requestStatus, result.notice ?? (hasContent ? '回答を受け取りました。' : '回答の本文がありませんでした。'));
      }
    } catch (error) {
      if (activeSend !== controller) return;
      if (controller.signal.aborted) showMessage(requestStatus, '中止しました。');
      else {
        showMessage(requestStatus);
        showMessage(requestError, errorMessage(error, connection.apiKey));
      }
    } finally {
      if (frame) cancelAnimationFrame(frame);
      if (activeSend === controller) {
        draw();
        activeSend = undefined;
        const restoreFocus = dialog.open && (document.activeElement === stop || document.activeElement === document.body);
        refreshChat();
        if (restoreFocus) question.focus({ preventScroll: true });
      }
    }
  }

  const close = find<HTMLButtonElement>('[data-ai-close]');
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    maskKey();
    resetModelList();
    launcher.focus();
  });

  editSettings.addEventListener('click', showSettings);
  cancelSettings.addEventListener('click', showChat);
  clear.addEventListener('click', () => {
    clearConversation();
    question.focus();
  });
  stop.addEventListener('click', () => {
    activeSend?.abort();
    question.focus({ preventScroll: true });
    refreshChat();
  });

  preset.addEventListener('change', () => {
    const chosen = PRESETS.find((item) => item.id === preset.value)!;
    if (base.value !== chosen.baseURL || protocol.value !== chosen.protocol) key.value = '';
    base.value = chosen.baseURL;
    protocol.value = chosen.protocol;
    maxSettings.hidden = chosen.protocol !== 'anthropic';
    model.value = chosen.model;
    resetModelList();
    maskKey();
    fieldError(base);
    fieldError(key);
    model.removeAttribute('aria-invalid');
  });
  for (const field of [base, protocol]) {
    field.addEventListener('input', () => {
      if (key.value) {
        key.value = '';
        showMessage(settingsStatus, '接続先の変更に合わせてキー欄を空にしました。新しい接続先のキーを入力してください。');
      }
      maskKey();
      resetModelList();
      maxSettings.hidden = protocol.value !== 'anthropic';
      fieldError(base);
      fieldError(key);
    });
  }
  model.addEventListener('input', () => {
    if (model.hasAttribute('aria-invalid')) showMessage(modelStatus);
    model.removeAttribute('aria-invalid');
  });
  key.addEventListener('input', () => {
    resetModelList();
    fieldError(key);
  });
  max.addEventListener('input', () => fieldError(max));
  showKey.addEventListener('click', () => {
    if (key.type === 'text') maskKey();
    else {
      key.type = 'text';
      showKey.textContent = 'キーを隠す';
    }
  });
  find('[data-ai-delete-key]').addEventListener('click', () => {
    key.value = '';
    rememberInput.checked = false;
    remember = false;
    if (settings?.apiKey) {
      settings = { ...settings, apiKey: '' };
      clearConversation();
    }
    maskKey();
    resetModelList();
    cancelSettings.hidden = !isConfigured();
    showMessage(settingsStatus, deleteSavedKey() ? 'キーを消しました。' : '保存したキーを消せませんでした。ブラウザのサイトデータの設定を確認してください。');
  });
  modelButton.addEventListener('click', async () => {
    const connection = readForm(true);
    if (!connection || activeList) return;
    const controller = new AbortController();
    activeList = controller;
    modelButton.disabled = true;
    showMessage(modelStatus, 'モデル一覧を取得中…');
    try {
      const models = await listModels(connection, controller.signal);
      if (activeList !== controller) return;
      modelList.replaceChildren(...models.map((entry) => new Option(entry, entry)));
      showMessage(modelStatus, models.length ? `${models.length} 件取得しました。モデル名の入力欄で候補を選べます。` : '候補がありません。モデル名を入力してください。');
    } catch (error) {
      if (activeList === controller) showMessage(modelStatus, errorMessage(error, connection.apiKey));
    } finally {
      if (activeList === controller) {
        activeList = undefined;
        modelButton.disabled = false;
      }
    }
  });
  settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const updated = readForm();
    if (!updated) return;
    if (!settings || !sameConnection(settings, updated) || settings.model !== updated.model || settings.apiKey !== updated.apiKey) clearConversation();
    settings = updated;
    remember = rememberInput.checked;
    showMessage(find('[data-ai-storage-note]'), saveSettings(updated, remember) ? '' : loadFailure);
    showChat();
  });

  question.addEventListener('input', () => {
    resizeQuestion();
    refreshChat();
  });
  window.addEventListener('resize', resizeQuestion);
  question.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault();
      compose.requestSubmit();
    }
  });
  compose.addEventListener('submit', (event) => {
    event.preventDefault();
    const prompt = question.value.trim();
    if (!prompt || activeSend) return;
    question.value = '';
    resizeQuestion();
    void ask(prompt);
  });
  for (const button of quickQuestions) {
    button.addEventListener('focus', () => {
      if (thread.childElementCount) button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    button.addEventListener('click', () => {
      const prompt = button.textContent!.trim();
      void ask(prompt, button.dataset.aiQuestion === 'selection' ? selected : '');
    });
  }

  window.addEventListener('pagehide', () => {
    activeSend?.abort();
    activeSend = undefined;
    resetModelList();
    clearConversation();
    selected = '';
    if (dialog.open) dialog.close();
  });

  return () => {
    if (dialog.open) return;
    selected = getSelectedText();
    dialog.showModal();
    if (isConfigured()) showChat();
    else showSettings();
  };
}

let show: ReturnType<typeof createPanel> | undefined;

export function openPanel(launcher: HTMLButtonElement) {
  show ??= createPanel(launcher);
  show();
}
