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
 * @returns {{ kind: 'suffix' | 'translation', name: string, dir: string } | null}
 */
export function unitFilenameIssue(filePath) {
  if (!filePath || filePath === '<text>' || filePath === '<input>') return null;

  const parts = filePath.replaceAll('\\', '/').split('/');
  const name = parts.at(-1);
  const dir = parts.at(-2);
  if (!name || !dir) return null;

  const ancestors = parts.slice(0, -1);
  if (ancestors.some((part) => SKIP_DIRS.has(part))) return null;
  if (!ancestors.some((part) => part === 'components' || part === 'domain')) return null;

  if (dir === 't') {
    if (name.endsWith('.t.ts')) return null;
    return { kind: 'translation', name, dir };
  }

  if (EXACT_SUFFIXES.some((suffix) => name === `${ dir }${ suffix }`)) return null;
  if (name.startsWith(`${ dir }.test.`)) return null;
  if (new RegExp(`^${ escapeRegExp(dir) }\\.component\\.[a-z]{2}\\.tsx$`).test(name)) return null;

  return { kind: 'suffix', name, dir };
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
          data: { name: issue.name, dir: issue.dir },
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

export const filenamePlugin = {
  meta: { name: 'layout' },
  rules: { filename: filenameRule },
};
