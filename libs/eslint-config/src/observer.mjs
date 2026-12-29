/**
 * An imported MobX `observer` takes an exported raw component. The wrapped export keeps the public name.
 * The same split is the convention for a similar wrapper. This rule checks named and namespace `observer` only.
 *
 * ```tsx
 * export function ExampleComponent() {
 *   return null;
 * }
 *
 * export const Example = observer(ExampleComponent);
 * ```
 */

/**
 * @param {import('estree').Node | undefined} node
 * @returns {import('estree').Node | null}
 */
function expressionOf(node) {
  if (!node) return null;

  const wraps = node.type === 'ChainExpression'
    || node.type === 'ParenthesizedExpression'
    || node.type === 'TSAsExpression'
    || node.type === 'TSSatisfiesExpression'
    || node.type === 'TSTypeAssertion'
    || node.type === 'TSNonNullExpression';

  return wraps ? node.expression : null;
}

function unwrapExpression(node) {
  let current = node;

  while (expressionOf(current)) current = expressionOf(current);

  return current;
}

/**
 * @param {import('estree').CallExpression} node
 * @returns {string | null}
 */
function assignedName(node) {
  let current = node;

  while (current.parent) {
    const parent = current.parent;

    if (expressionOf(parent) === current) {
      current = parent;
      continue;
    }

    if (parent.type === 'VariableDeclarator' && parent.init === current && parent.id.type === 'Identifier') {
      return parent.id.name;
    }

    return null;
  }

  return null;
}

/**
 * @param {import('estree').Identifier | import('estree').Literal} imported
 */
function importedName(imported) {
  if (imported.type === 'Identifier') return imported.name;
  if (typeof imported.value === 'string') return imported.value;
  return null;
}

/**
 * @param {import('estree').Node | undefined} callee
 * @param {Set<string>} observerNames
 * @param {Set<string>} observerNamespaces
 */
function isObserverCallee(callee, observerNames, observerNamespaces) {
  const node = unwrapExpression(callee);
  if (!node) return false;
  if (node.type === 'Identifier') return observerNames.has(node.name);
  if (node.type !== 'MemberExpression' || node.computed) return false;

  const object = unwrapExpression(node.object);
  const property = node.property;

  return Boolean(
    object
    && object.type === 'Identifier'
    && observerNamespaces.has(object.name)
    && property.type === 'Identifier'
    && property.name === 'observer',
  );
}

export const observerRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Export the raw component, then pass it to observer.',
    },
    schema: [],
    messages: {
      inline: 'Export the raw component, then pass it to observer. Do not wrap an inline function.',
      namedInline: 'Export {{component}}, then: export const {{name}} = observer({{component}}).',
      name: 'Pass {{component}} to observer. The wrapped export stays {{name}}.',
      exportRaw: 'Export the raw component as {{component}}.',
      suffix: 'Name the raw component with a Component suffix and export it before passing it to observer.',
    },
  },
  create(context) {
    /** @type {Set<string>} */
    const observerNames = new Set();
    /** @type {Set<string>} */
    const observerNamespaces = new Set();
    /** @type {Set<string>} */
    const exportedNames = new Set();
    /** @type {object[]} */
    const calls = [];

    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type') return;

        const source = typeof node.source.value === 'string' ? node.source.value : '';
        const fromMobx = source.includes('mobx');

        for (const specifier of node.specifiers) {
          if (specifier.importKind === 'type') continue;
          if (specifier.type === 'ImportNamespaceSpecifier') {
            if (fromMobx) observerNamespaces.add(specifier.local.name);
            continue;
          }
          if (specifier.type !== 'ImportSpecifier' || !fromMobx) continue;
          if (importedName(specifier.imported) !== 'observer') continue;
          observerNames.add(specifier.local.name);
        }
      },
      ExportNamedDeclaration(node) {
        if (node.exportKind === 'type') return;

        const declaration = node.declaration;

        if (declaration?.type === 'FunctionDeclaration' && declaration.id) {
          exportedNames.add(declaration.id.name);
        } else if (declaration?.type === 'ClassDeclaration' && declaration.id) {
          exportedNames.add(declaration.id.name);
        } else if (declaration?.type === 'VariableDeclaration') {
          for (const declarator of declaration.declarations) {
            if (declarator.id.type === 'Identifier') exportedNames.add(declarator.id.name);
          }
        }

        for (const specifier of node.specifiers) {
          if (specifier.exportKind === 'type') continue;
          if (specifier.local.type === 'Identifier') exportedNames.add(specifier.local.name);
          if (specifier.exported.type === 'Identifier') exportedNames.add(specifier.exported.name);
        }
      },
      CallExpression(node) {
        if (!isObserverCallee(node.callee, observerNames, observerNamespaces)) return;

        calls.push({
          call: node,
          arg: unwrapExpression(node.arguments[0]),
          publicName: assignedName(node),
        });
      },
      'Program:exit'() {
        for (const site of calls) reportSite(context, site, exportedNames);
      },
    };
  },
};

/**
 * @param {import('eslint').Rule.RuleContext} context
 * @param {{ arg: import('estree').Node | undefined, publicName: string | null }} site
 * @param {Set<string>} exportedNames
 */
function reportSite(context, site, exportedNames) {
  const { arg, publicName } = site;
  const component = publicName ? `${ publicName }Component` : null;
  const inline = !arg || arg.type !== 'Identifier';

  if (inline) {
    context.report(component
      ? { node: arg ?? site.call, messageId: 'namedInline', data: { name: publicName, component } }
      : { node: arg ?? site.call, messageId: 'inline' });
    return;
  }

  if (component && arg.name !== component) {
    context.report({ node: arg, messageId: 'name', data: { name: publicName, component } });
    return;
  }

  if (!component && !arg.name.endsWith('Component')) {
    context.report({ node: arg, messageId: 'suffix' });
    return;
  }

  const rawName = component ?? arg.name;

  if (!exportedNames.has(rawName)) {
    context.report({ node: arg, messageId: 'exportRaw', data: { component: rawName } });
  }
}
