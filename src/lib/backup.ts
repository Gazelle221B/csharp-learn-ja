// Saving the learning record to a file and reading it back (docs/SPEC.md の「記録のファイル」).
// The checks and the rules for combining live in backup-model.mjs; this file only touches the
// browser: localStorage, the chosen file and the download.
import {
  LocalUnreadable, backupFileName, backupMessages, backupSummary, buildBackup, dataFromStorage,
  exportMessages, includedKeys, maxBackupBytes, mergeBackup, parseBackup, storageEntries,
} from './backup-model.mjs';
import type { BackupData } from './backup-model.mjs';
import { notifyProgressChange } from './progress';
import { localDay } from './review-model.mjs';
import { notifyReviewChange } from './review-store';

export const backupNotices = {
  saved: (name: string) => `記録をファイルに保存しました（${name}）。`,
  saveBlocked: 'この端末では記録を読めないので、ファイルに保存できませんでした。',
  imported: '記録を読み込みました。',
  unchanged: '記録を読み込みました。ファイルの記録は、この端末にもう全部ありました。',
  writeBlocked: 'この端末に記録を保存できませんでした。この端末の記録は元のままです。',
  restoreFailed: 'この端末に記録を保存できませんでした。ページを読み込み直して、記録を確かめてください。',
  canceled: '読み込みをやめました。何も書き換えていません。',
};

export type Counts = {
  pages: number; exercises: number; quizzes: number; problems: number;
  reviews: number; drillPassed: number; drafts: number;
};
export type Preview =
  | { ok: true; data: BackupData; savedOn: string; skipped: number; counts: Counts; drillMessage: string }
  | { ok: false; message: string };
export type Outcome = { ok: boolean; message: string; notice?: string };

const isBackupKey = (key: string) =>
  includedKeys.some((item) => (item.prefix ? key.startsWith(item.key) : key === item.key));

/** Only the keys that go in a file are read. The AI key and the theme are never touched. */
function storedPairs(): [string, string | null][] {
  const pairs: [string, string | null][] = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (key !== null && isBackupKey(key)) pairs.push([key, localStorage.getItem(key)]);
  }
  return pairs;
}

/** This device's record. `blocked` is the sentence for a browser that refuses to open its storage. */
function readLocal(today: string, unreadable: string, blocked: string): { ok: true; data: BackupData } | { ok: false; message: string } {
  try {
    return { ok: true, data: dataFromStorage(storedPairs(), today) };
  } catch (error) {
    return { ok: false, message: error instanceof LocalUnreadable ? unreadable : blocked };
  }
}

function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers start the download after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Write this device's record to `cslearn-kiroku-<day>.json`. Nothing on the device changes. */
export function saveBackupFile(): Outcome {
  const today = localDay();
  const local = readLocal(today, exportMessages['local-unreadable'], backupNotices.saveBlocked);
  if (!local.ok) return local;
  const result = buildBackup(local.data, today);
  if (!result.ok) return { ok: false, message: result.message };
  const name = backupFileName(today);
  download(result.text, name);
  return { ok: true, message: backupNotices.saved(name), notice: result.notice?.message };
}

/** Check a chosen file and this device's record, and say what reading it would bring. Nothing is written. */
export async function previewBackupFile(file: File): Promise<Preview> {
  if (file.size > maxBackupBytes) return { ok: false, message: backupMessages['too-large'] };
  let text: string;
  try {
    text = await file.text();
  } catch {
    return { ok: false, message: backupMessages['not-json'] };
  }
  const today = localDay();
  const parsed = parseBackup(text, today);
  if (!parsed.ok) return { ok: false, message: parsed.message };
  const local = readLocal(today, backupMessages['local-unreadable'], backupNotices.writeBlocked);
  if (!local.ok) return local;
  const summary = backupSummary(parsed.data, local.data);
  const { pages, exercises, quizzes, problems, reviews, drillPassed, drafts } = summary;
  return {
    ok: true,
    data: parsed.data,
    savedOn: parsed.savedOn,
    skipped: parsed.skipped,
    counts: { pages, exercises, quizzes, problems, reviews, drillPassed, drafts },
    // Without a daily drill record in the file there is nothing to choose between, so nothing is said.
    drillMessage: 'drillMessage' in summary && Object.keys(parsed.data.drill.records).length ? summary.drillMessage : '',
  };
}

/** Put back what each key held before the import. Returns false when the browser refused that too. */
function restore(written: string[], before: Map<string, string | null>) {
  let restored = true;
  for (const key of written) {
    try {
      const value = before.get(key) ?? null;
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      restored = false;
    }
  }
  return restored;
}

/** Add a checked file's record to this device's. This device's record is read again first, so answers
 * given in another tab since the preview are kept. Everything is worked out before the first write;
 * if the browser stops accepting writes halfway, the keys already written get their old text back.
 */
export function importBackup(incoming: BackupData): Outcome {
  const today = localDay();
  const local = readLocal(today, backupMessages['local-unreadable'], backupNotices.writeBlocked);
  if (!local.ok) return local;
  const entries = storageEntries(mergeBackup(local.data, incoming));
  const before = new Map<string, string | null>();
  try {
    for (const [key] of entries) before.set(key, localStorage.getItem(key));
  } catch {
    return { ok: false, message: backupNotices.writeBlocked };
  }
  // `null` means nothing to write: an import never removes a key.
  const changes = entries.filter((entry): entry is [string, string] => entry[1] !== null && entry[1] !== before.get(entry[0]));
  const written: string[] = [];
  try {
    for (const [key, text] of changes) {
      localStorage.setItem(key, text);
      written.push(key);
    }
  } catch {
    // The key that failed may hold part of a value in some browsers, so it is put back as well.
    const failed = changes[written.length]?.[0];
    const restored = restore(failed ? [...written, failed] : written, before);
    return { ok: false, message: restored ? backupNotices.writeBlocked : backupNotices.restoreFailed };
  }
  if (!changes.length) return { ok: true, message: backupNotices.unchanged };
  notifyProgressChange();
  notifyReviewChange();
  return { ok: true, message: backupNotices.imported };
}
