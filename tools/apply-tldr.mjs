import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_LINE_LENGTH = 40;
const MIN_LINES = 1;
const MAX_LINES = 3;

function charLength(str) {
  return [...str].length;
}

function yamlSingleQuote(str) {
  return `'${str.replace(/'/g, "''")}'`;
}

export function validateTldrLines(filePath, lines) {
  if (!Array.isArray(lines)) {
    throw new Error(`${filePath}: tldr must be an array of 1 to 3 strings.`);
  }
  if (lines.length < MIN_LINES || lines.length > MAX_LINES) {
    throw new Error(`${filePath}: tldr must have between ${MIN_LINES} and ${MAX_LINES} lines (got ${lines.length}).`);
  }
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (typeof line !== 'string' || line.length === 0) {
      throw new Error(`${filePath}: tldr[${i}] must be a non-empty string.`);
    }
    if (/[\r\n]/.test(line)) {
      throw new Error(`${filePath}: tldr[${i}] must not contain line breaks.`);
    }
    if (charLength(line) > MAX_LINE_LENGTH) {
      throw new Error(`${filePath}: tldr[${i}] exceeds ${MAX_LINE_LENGTH} characters (got ${charLength(line)}).`);
    }
  }
}

export function applyTldrToContent(content, lines, filePath = '<input>') {
  validateTldrLines(filePath, lines);

  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?=\r?\n|$)/);
  if (!fmMatch) {
    throw new Error(`${filePath}: frontmatter not found.`);
  }

  const fmBody = fmMatch[1];
  const rest = content.slice(fmMatch[0].length);
  const fmLines = fmBody.split(/\r?\n/);

  const tldrBlock = ['tldr:', ...lines.map((line) => `  - ${yamlSingleQuote(line)}`)];

  const tldrIdx = fmLines.findIndex((line) => /^tldr:(?:\s|$)/.test(line));
  let newFmLines;

  if (tldrIdx !== -1) {
    let endIdx = tldrIdx + 1;
    while (endIdx < fmLines.length && /^[ \t]+/.test(fmLines[endIdx])) {
      endIdx += 1;
    }
    newFmLines = [
      ...fmLines.slice(0, tldrIdx),
      ...tldrBlock,
      ...fmLines.slice(endIdx),
    ];
  } else {
    const descIdx = fmLines.findIndex((line) => /^description:(?:\s|$)/.test(line));
    if (descIdx === -1) {
      throw new Error(`${filePath}: description field not found in frontmatter.`);
    }
    let insertIdx = descIdx + 1;
    while (insertIdx < fmLines.length && /^[ \t]+/.test(fmLines[insertIdx])) {
      insertIdx += 1;
    }
    newFmLines = [
      ...fmLines.slice(0, insertIdx),
      ...tldrBlock,
      ...fmLines.slice(insertIdx),
    ];
  }

  return ['---', ...newFmLines, '---'].join(eol) + rest;
}

export async function applyTldrMap(map, { cwd = process.cwd() } = {}) {
  if (!map || typeof map !== 'object' || Array.isArray(map)) {
    throw new Error('Map JSON must be an object mapping file paths to string arrays.');
  }

  const entries = Object.entries(map);
  const plannedWrites = [];

  for (const [relPath, lines] of entries) {
    validateTldrLines(relPath, lines);
    const absPath = path.resolve(cwd, relPath);
    let original;
    try {
      original = await readFile(absPath, 'utf8');
    } catch (error) {
      throw new Error(`${relPath}: failed to read file (${error.message}).`);
    }
    const updated = applyTldrToContent(original, lines, relPath);
    plannedWrites.push({ absPath, relPath, updated });
  }

  for (const { absPath, updated } of plannedWrites) {
    await writeFile(absPath, updated, 'utf8');
  }

  return plannedWrites.map(({ relPath }) => relPath);
}

async function main() {
  const mapFile = process.argv[2];
  if (!mapFile) {
    console.error('Usage: node tools/apply-tldr.mjs <map.json>');
    process.exit(1);
  }
  const raw = await readFile(path.resolve(process.cwd(), mapFile), 'utf8');
  const map = JSON.parse(raw);
  const updatedFiles = await applyTldrMap(map);
  console.log(`Updated ${updatedFiles.length} file(s).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
