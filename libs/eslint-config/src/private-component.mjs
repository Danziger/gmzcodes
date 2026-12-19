/**
 * A nested subcomponent is imported only from its parent unit. Another unit
 * imports the parent, not a file under that unit's `components/` directory.
 * Relative paths and `@/` aliases are both checked.
 *
 * Allowed from `sidebar/sidebar.component.tsx`:
 *
 * ```ts
 * import { Notch } from './components/notch/notch.component';
 * ```
 *
 * Allowed from another unit:
 *
 * ```ts
 * import { Sidebar } from '@/components/common/sidebar/sidebar.component';
 * ```
 *
 * Rejected from another unit:
 *
 * ```ts
 * import { Notch } from '@/components/common/sidebar/components/notch/notch.component';
 * ```
 */

import path from 'node:path';

/**
 * @param {string} filePath
 * @returns {string[]}
 */
function pathParts(filePath) {
  return filePath.replaceAll('\\', '/').split('/');
}

/**
 * @param {string} filePath
 * @returns {string | null}
 */
export function privateComponentOwner(filePath) {
  const parts = pathParts(filePath);
  const rootIndex = parts.findIndex((part) => part === 'components' || part === 'domain');
  if (rootIndex < 0) return null;

  for (let index = rootIndex + 1; index < parts.length - 1; index += 1) {
    if (parts[index] !== 'components') continue;
    return parts.slice(0, index).join('/');
  }

  return null;
}

/**
 * @param {string} importer
 * @param {string} specifier
 * @returns {string | null}
 */
export function resolveImport(importer, specifier) {
  if (specifier.startsWith('.')) {
    return path.resolve(path.dirname(importer), specifier);
  }

  if (!specifier.startsWith('@/')) return null;

  const normalized = importer.replaceAll('\\', '/');
  const marker = '/src/';
  const at = normalized.lastIndexOf(marker);
  if (at < 0) return null;

  return path.resolve(normalized.slice(0, at + '/src'.length), specifier.slice(2));
}

/**
 * @param {string} importer
 * @param {string} owner
 * @returns {boolean}
 */
function importerOwns(importer, owner) {
  const normalizedImporter = importer.replaceAll('\\', '/');
  const normalizedOwner = owner.replaceAll('\\', '/');
  return normalizedImporter === normalizedOwner
    || normalizedImporter.startsWith(`${ normalizedOwner }/`);
}

export const privateComponentRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Import a nested subcomponent only from its parent unit.',
    },
    schema: [],
    messages: {
      private: 'Import "{{owner}}" instead of a subcomponent under "{{owner}}/components/".',
    },
  },
  create(context) {
    /**
     * @param {import('estree').Node} node
     * @param {string | null | undefined} specifier
     */
    function check(node, specifier) {
      if (!specifier) return;

      const resolved = resolveImport(context.filename, specifier);
      if (!resolved) return;

      const owner = privateComponentOwner(resolved);
      if (!owner || importerOwns(context.filename, owner)) return;

      context.report({
        node,
        messageId: 'private',
        data: { owner: path.basename(owner) },
      });
    }

    return {
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        check(node, node.source?.value);
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        if (node.source.type === 'Literal' && typeof node.source.value === 'string') {
          check(node, node.source.value);
        }
      },
    };
  },
};
