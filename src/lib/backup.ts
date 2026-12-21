// Saving the learning record to a file and reading it back (docs/SPEC.md の「記録のファイル」).
// The checks and the rules for combining live in backup-model.mjs; this file only touches the
// browser: localStorage, the chosen file and the download.
import {
  LocalUnreadable, backupFileName, backupMessages, backupSummary, buildBackup, dataFromStorage, drillSide,
  exportMessages, includedKeys, maxBackupBytes, mergeBackup, parseBackup, storageEntries,
} from './backup-model.mjs';
import type { BackupData, DrillSide } from './backup-model.mjs';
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
  changed: '別の画面で記録が変わったので、もう一度確かめてください。',
};

export type Counts = {
  pages: number; exercises: number; quizzes: number; problems: number;
  rewrites: number; reviews: number; drillPassed: number; drafts: number;
};
/** `seen` is this device's record as the preview read it, and `drill` the daily drill side it named:
 * the import writes only while both still hold. */
export type ShownPreview = {
  ok: true; data: BackupData; savedOn: string; skipped: number; counts: Counts; drillMessage: string;
  seen: Map<string, string | null>; drill: DrillSide;
};
export type Preview = ShownPreview | { ok: false; message: string };
/** `changed`: the record changed after the preview, so nothing was written and the preview must be shown again. */
export type Outcome = { ok: boolean; message: string; notice?: string; changed?: true; canceled?: true };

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

/** This device's record, and the saved text of each key it came from.
 * `blocked` is the sentence for a browser that refuses to open its storage. */
function readLocal(today: string, unreadable: string, blocked: string):
  { ok: true; data: BackupData; seen: Map<string, string | null> } | { ok: false; message: string } {
  try {
    const pairs = storedPairs();
    return { ok: true, data: dataFromStorage(pairs, today), seen: new Map(pairs) };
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
  const parsed = parseBackup(text, localDay());
  if (!parsed.ok) return { ok: false, message: parsed.message };
  return previewData(parsed.data, parsed.savedOn, parsed.skipped);
}

/** The preview of a checked file against this device's record as it is now. */
function previewData(data: BackupData, savedOn: string, skipped: number): Preview {
  const local = readLocal(localDay(), backupMessages['local-unreadable'], backupNotices.writeBlocked);
  if (!local.ok) return local;
  const summary = backupSummary(data, local.data);
  const { pages, exercises, quizzes, problems, reviews, drillPassed, drafts } = summary;
  return {
    ok: true,
    data,
    savedOn,
    skipped,
    counts: { pages, exercises, quizzes, problems, rewrites: Object.keys(data.rewrite).length, reviews, drillPassed, drafts },
    // Without a daily drill record in the file there is nothing to choose between, so nothing is said.
    drillMessage: 'drillMessage' in summary && Object.keys(data.drill.records).length ? summary.drillMessage : '',
    seen: local.seen,
    drill: drillSide(local.data.drill, data.drill),
  };
}

/** Show the same file again against this device's record as it is now (after `changed`). */
export const refreshPreview = (shown: ShownPreview) => previewData(shown.data, shown.savedOn, shown.skipped);

/** Put back what each key held before the import, but only where the key still holds what this import
 * wrote: a key another tab wrote since is left alone. Keys the import added are removed first, then the
 * old values that are shorter go back first, so there is room for each old value in turn.
 * Returns false when the browser refused that too.
 */
function restore(written: [string, string][], before: Map<string, string | null>) {
  let restored = true;
  const steps: { key: string; old: string | null; growth: number }[] = [];
  for (const [key, text] of written) {
    try {
      if (localStorage.getItem(key) !== text) continue;
    } catch {
      restored = false;
      continue;
    }
    const old = before.get(key) ?? null;
    steps.push({ key, old, growth: old === null ? -Infinity : old.length - text.length });
  }
  steps.sort((a, b) => a.growth - b.growth);
  for (const { key, old } of steps) {
    try {
      if (old === null) localStorage.removeItem(key);
      else localStorage.setItem(key, old);
    } catch {
      restored = false;
    }
  }
  return restored;
}

/** Add a checked file's record to this device's. Nothing is written when the record changed after the
 * preview, where it matters: a key the import would write no longer holds what the preview read, or the
 * daily drill side is no longer the one the preview named. Then `changed` is set and the preview must be
 * shown again. Everything is worked out before the first write; if the browser stops accepting writes
 * halfway, the keys already written get their old text back. Imports in two tabs take turns where the
 * browser has `navigator.locks`. `wanted` is asked again once the turn comes: when the person cancelled
 * or chose another file while waiting, nothing is written.
 */
export async function importBackup(shown: ShownPreview, wanted: () => boolean = () => true): Promise<Outcome> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
  if (locks?.request) {
    let outcome: Outcome | undefined;
    try {
      await locks.request('csharp-learn-ja backup import', () => {
        outcome = wanted() ? writeImport(shown) : { ok: false, canceled: true, message: backupNotices.canceled };
      });
    } catch {
      // Some browsers refuse locks (an opaque origin, for example). Then the import runs without one.
    }
    if (outcome) return outcome;
  }
  if (!wanted()) return { ok: false, canceled: true, message: backupNotices.canceled };
  return writeImport(shown);
}

function writeImport(shown: ShownPreview): Outcome {
  const today = localDay();
  const local = readLocal(today, backupMessages['local-unreadable'], backupNotices.writeBlocked);
  if (!local.ok) return local;
  const entries = storageEntries(mergeBackup(local.data, shown.data));
  const before = new Map<string, string | null>();
  try {
    for (const [key] of entries) before.set(key, localStorage.getItem(key));
  } catch {
    return { ok: false, message: backupNotices.writeBlocked };
  }
  // `null` means nothing to write: an import never removes a key.
  const changes = entries.filter((entry): entry is [string, string] => entry[1] !== null && entry[1] !== before.get(entry[0]));
  const moved = changes.some(([key]) => (before.get(key) ?? null) !== (shown.seen.get(key) ?? null));
  if (moved || drillSide(local.data.drill, shown.data.drill) !== shown.drill) {
    return { ok: false, changed: true, message: backupNotices.changed };
  }
  const written: [string, string][] = [];
  try {
    for (const [key, text] of changes) {
      localStorage.setItem(key, text);
      written.push([key, text]);
    }
  } catch {
    // The key that failed was not written, so it is left as it is.
    const restored = restore(written, before);
    return { ok: false, message: restored ? backupNotices.writeBlocked : backupNotices.restoreFailed };
  }
  if (!changes.length) return { ok: true, message: backupNotices.unchanged };
  notifyProgressChange();
  notifyReviewChange();
  return { ok: true, message: backupNotices.imported };
}
