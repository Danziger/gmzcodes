/**
 * An object type is a name. A type literal is allowed only as the whole
 * right-hand side of a type alias. A nested object type, and a type literal
 * in a signature, field, generic, assertion, or `satisfies`, is rejected.
 *
 * ```ts
 * type QuotePageProps = { quoteId: string };
 * ```
 */

export const inlineTypeRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Name an object type. A type literal is only the whole right-hand side of a type alias.',
    },
    schema: [],
    messages: {
      inline: 'Name this object type. A type literal is only allowed as the whole right-hand side of a type alias.',
    },
  },
  create(context) {
    return {
      TSTypeLiteral(node) {
        const parent = node.parent;
        if (parent?.type === 'TSTypeAliasDeclaration' && parent.typeAnnotation === node) return;

        context.report({ node, messageId: 'inline' });
      },
    };
  },
};
