import { normalizeBaseURL, PRESETS, type AISettings } from './config';

export const DEFAULT_MAX_TOKENS = 64000;
const SETTINGS_KEY = 'cslearn:ai:v1';
const API_KEY = 'cslearn:ai:key:v1';
type StorageName = 'sessionStorage' | 'localStorage';
type Connection = Pick<AISettings, 'baseURL' | 'protocol'>;

export function sameConnection(first: Connection, second: Connection) {
  return first.baseURL === second.baseURL && first.protocol === second.protocol;
}

export function requiresKey(connection: Connection) {
  return connection.protocol === 'anthropic' || PRESETS.some((preset) => preset.requiresKey && sameConnection(connection, preset));
}

function read(storage: StorageName, key: string) {
  try {
    return JSON.parse(window[storage].getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(storage: StorageName, key: string, data: object | null) {
  try {
    if (data === null) window[storage].removeItem(key);
    else window[storage].setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(): { settings: AISettings | null; remember: boolean } {
  const saved = read('localStorage', SETTINGS_KEY);
  if (!saved || (saved.protocol !== 'openai' && saved.protocol !== 'anthropic') || typeof saved.model !== 'string') {
    return { settings: null, remember: false };
  }
  let baseURL: string;
  try {
    baseURL = normalizeBaseURL(saved.baseURL);
  } catch {
    return { settings: null, remember: false };
  }
  const connection = { baseURL, protocol: saved.protocol };
  const keyFor = (storage: StorageName) => {
    const record = read(storage, API_KEY);
    return record && sameConnection(connection, record) && typeof record.apiKey === 'string' ? record.apiKey : '';
  };
  const sessionKey = keyFor('sessionStorage');
  const storedKey = keyFor('localStorage');
  return {
    settings: {
      ...connection,
      model: saved.model,
      apiKey: sessionKey || storedKey,
      maxTokens: Number.isSafeInteger(saved.maxTokens) && saved.maxTokens > 0 ? saved.maxTokens : DEFAULT_MAX_TOKENS,
    },
    remember: !sessionKey && Boolean(storedKey),
  };
}

export function deleteSavedKey() {
  const local = write('localStorage', API_KEY, null);
  const session = write('sessionStorage', API_KEY, null);
  return local && session;
}

export function saveSettings({ apiKey, ...settings }: AISettings, remember: boolean) {
  const saved = write('localStorage', SETTINGS_KEY, settings);
  if (!apiKey) return deleteSavedKey() && saved;
  const record = { baseURL: settings.baseURL, protocol: settings.protocol, apiKey };
  const local = write('localStorage', API_KEY, remember ? record : null);
  const session = write('sessionStorage', API_KEY, remember && local ? null : record);
  return saved && local && session;
}
