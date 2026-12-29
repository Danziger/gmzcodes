/**
 * A unit file uses its directory name and an allowed suffix. A nested unit
 * lives in the parent unit's `components/` directory. Files do not sit
 * directly in that folder.
 *
 * ```text
 * sidebar/sidebar.component.tsx
 * sidebar/components/notch/notch.component.tsx
 * ```
 */

import fs from 'node:fs';
import path from 'node:path';

const EXACT_SUFFIXES = [
  '.ts',
  '.tsx',
  '.component.tsx',
  '.page.tsx',
  '.hooks.ts',
  '.store.ts',
  '.service.ts',
  '.repository.ts',
  '.schemas.ts',
  '.routes.ts',
  '.routes.tsx',
  '.handlers.ts',
  '.types.ts',
  '.constants.ts',
  '.utils.ts',
  '.utils.tsx',
  '.module.scss',
  '.t.ts',
];

const SKIP_DIRS = new Set(['node_modules', '.next', 'dist', 'out', 'coverage', 'old']);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * @param {string} filePath
 * @returns {string[]}
 */
function pathParts(filePath) {
  return filePath.replaceAll('\\', '/').split('/');
}

/**
 * @param {string[]} parts
 * @returns {number}
 */
function layoutRootIndex(parts) {
  return parts.findIndex((part) => part === 'components' || part === 'domain');
}

/**
 * @param {string} dirName
 * @param {string} name
 * @returns {boolean}
 */
function isUnitFileName(dirName, name) {
  if (EXACT_SUFFIXES.some((suffix) => name === `${ dirName }${ suffix }`)) return true;
  if (name.startsWith(`${ dirName }.test.`)) return true;
  return new RegExp(`^${ escapeRegExp(dirName) }\\.component\\.[a-z]{2}\\.tsx$`).test(name);
}

/**
 * @param {string} dirPath
 * @returns {boolean}
 */
function directoryIsUnit(dirPath) {
  const dirName = path.basename(dirPath);
  let entries;

  try {
    entries = fs.readdirSync(dirPath);
  } catch {
    return false;
  }

  return entries.some((name) => isUnitFileName(dirName, name));
}

/**
 * @param {string} filePath
 * @returns {{
 *   kind: 'suffix' | 'translation' | 'componentsDir' | 'nested',
 *   name: string,
 *   dir: string,
 *   unit?: string
 * } | null}
 */
export function unitFilenameIssue(filePath) {
  if (!filePath || filePath === '<text>' || filePath === '<input>') return null;

  const parts = pathParts(filePath);
  const name = parts.at(-1);
  const dir = parts.at(-2);
  if (!name || !dir) return null;

  const ancestors = parts.slice(0, -1);
  if (ancestors.some((part) => SKIP_DIRS.has(part))) return null;
  if (!ancestors.some((part) => part === 'components' || part === 'domain')) return null;

  const rootIndex = layoutRootIndex(ancestors);
  if (dir === 'components' && ancestors.lastIndexOf('components') > rootIndex) {
    return { kind: 'componentsDir', name, dir, unit: ancestors.at(-2) };
  }

  if (dir === 't') {
    if (name.endsWith('.t.ts')) return nestedUnitIssue(filePath, parts, name, dir);
    return { kind: 'translation', name, dir };
  }

  if (!isUnitFileName(dir, name)) {
    return { kind: 'suffix', name, dir };
  }

  return nestedUnitIssue(filePath, parts, name, dir);
}

/**
 * @param {string} filePath
 * @param {string[]} parts
 * @param {string} name
 * @param {string} dir
 * @returns {{ kind: 'nested', name: string, dir: string, unit: string } | null}
 */
function nestedUnitIssue(filePath, parts, name, dir) {
  const ancestors = parts.slice(0, -1);
  const rootIndex = layoutRootIndex(ancestors);
  if (rootIndex < 0) return null;

  const absolute = path.isAbsolute(filePath) ? filePath : path.resolve(filePath);
  const absoluteParts = pathParts(absolute);
  const absoluteAncestors = absoluteParts.slice(0, -1);

  for (let index = rootIndex + 1; index < ancestors.length - 1; index += 1) {
    const unitName = ancestors[index];
    if (unitName === 't' || unitName === 'components') continue;

    const unitPath = absoluteAncestors.slice(0, index + 1).join('/') || path.sep;
    if (!directoryIsUnit(unitPath)) continue;

    const next = ancestors[index + 1];
    if (next === 't' || next === 'components') continue;

    return { kind: 'nested', name, dir, unit: unitName };
  }

  return null;
}

export const filenameRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require a unit file name to use its directory name and an allowed suffix.',
    },
    schema: [],
    messages: {
      suffix: 'File "{{name}}" in "{{dir}}/" must use the directory name with an allowed suffix.',
      translation: 'File "{{name}}" in t/ must end with .t.ts.',
      componentsDir:
        'File "{{name}}" does not sit in "{{unit}}/components/". Put each subcomponent in its own unit directory.',
      nested: 'A unit nested under "{{unit}}/" lives in "{{unit}}/components/".',
    },
  },
  create(context) {
    return {
      Program(node) {
        const issue = unitFilenameIssue(context.filename);
        if (!issue) return;

        context.report({
          loc: { start: node.loc.start, end: node.loc.start },
          messageId: issue.kind,
          data: { name: issue.name, dir: issue.dir, unit: issue.unit },
        });
      },
    };
  },
};

export const filenameParser = {
  meta: { name: 'layout/filename' },
  parse() {
    return {
      type: 'Program',
      body: [],
      sourceType: 'script',
      loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
      range: [0, 0],
      comments: [],
      tokens: [],
    };
  },
};
