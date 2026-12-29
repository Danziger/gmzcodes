/**
 * A boolean prop starts with `is`, `are`, `has`, `can`, `should`, or `did`,
 * then an uppercase letter. The check is the property on a type whose name
 * ends in `Props`.
 *
 * ```ts
 * interface MenuProps {
 *   isOpen: boolean;
 * }
 * ```
 */

const PREFIX = /^(?:is|are|has|can|should|did)[A-Z]/;

/**
 * @param {import('estree').Node | null | undefined} node
 * @returns {boolean}
 */
function isBooleanType(node) {
  if (!node) return false;

  if (node.type === 'TSBooleanKeyword') return true;

  if (node.type === 'TSParenthesizedType') return isBooleanType(node.typeAnnotation);

  if (node.type !== 'TSUnionType') return false;

  let hasBoolean = false;

  for (const part of node.types) {
    if (part.type === 'TSBooleanKeyword') {
      hasBoolean = true;
      continue;
    }

    if (part.type === 'TSUndefinedKeyword' || part.type === 'TSNullKeyword') continue;

    if (part.type === 'TSLiteralType' && typeof part.literal.value === 'boolean') {
      hasBoolean = true;
      continue;
    }

    return false;
  }

  return hasBoolean;
}

/**
 * @param {import('estree').Node | null | undefined} node
 * @returns {string | null}
 */
function propsTypeName(node) {
  let current = node;

  while (current) {
    if (current.type === 'TSInterfaceDeclaration' || current.type === 'TSTypeAliasDeclaration') {
      return current.id?.name ?? null;
    }

    current = current.parent;
  }

  return null;
}

export const booleanPrefixRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'A boolean prop starts with is, are, has, can, should, or did.',
    },
    schema: [],
    messages: {
      prefix: 'Boolean prop "{{ name }}" must start with is, are, has, can, should, or did.',
    },
  },
  create(context) {
    return {
      TSPropertySignature(node) {
        const name = propsTypeName(node);
        if (!name?.endsWith('Props')) return;
        if (!isBooleanType(node.typeAnnotation?.typeAnnotation)) return;
        if (node.key.type !== 'Identifier') return;
        if (PREFIX.test(node.key.name)) return;

        context.report({ node: node.key, messageId: 'prefix', data: { name: node.key.name } });
      },
    };
  },
};
