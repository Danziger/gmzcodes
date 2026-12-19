/**
 * A public subcomponent stays on the parent compound export. The parent does
 * not re-export `Header`. Another unit writes `<Modal.Header>`.
 *
 * ```tsx
 * export const Modal = {
 *   Root,
 *   Header,
 *   Body,
 *   Footer,
 * };
 * ```
 */

import { privateComponentOwner, resolveImport } from './private-component.mjs';

/**
 * @param {string} importer
 * @param {string | null | undefined} specifier
 * @returns {boolean}
 */
function importsNestedComponent(importer, specifier) {
  if (!specifier) return false;

  const resolved = resolveImport(importer, specifier);
  if (!resolved) return false;

  return privateComponentOwner(resolved) != null;
}

export const compoundScopeRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Keep a subcomponent on the parent compound export. Do not re-export it on its own.',
    },
    schema: [],
    messages: {
      scope: 'Keep this subcomponent on the parent compound export. Use Modal.Header, not Header.',
    },
  },
  create(context) {
    const nestedLocals = new Set();

    /**
     * @param {import('estree').Node} node
     */
    function report(node) {
      context.report({ node, messageId: 'scope' });
    }

    return {
      ImportDeclaration(node) {
        if (!importsNestedComponent(context.filename, node.source.value)) return;

        for (const specifier of node.specifiers) {
          nestedLocals.add(specifier.local.name);
        }
      },
      ExportNamedDeclaration(node) {
        if (node.source && importsNestedComponent(context.filename, node.source.value)) {
          report(node);
          return;
        }

        for (const specifier of node.specifiers) {
          if (specifier.local.type === 'Identifier' && nestedLocals.has(specifier.local.name)) {
            report(specifier);
          }
        }
      },
      ExportAllDeclaration(node) {
        if (importsNestedComponent(context.filename, node.source.value)) report(node);
      },
      ExportDefaultDeclaration(node) {
        if (node.declaration.type === 'Identifier' && nestedLocals.has(node.declaration.name)) {
          report(node);
        }
      },
    };
  },
};
