/** @type {import('stylelint').Config} */
const stylelintConfig = {
  extends: ['stylelint-config-standard-scss'],
  plugins: ['@stylistic/stylelint-plugin'],
  ignoreFiles: [
    '**/node_modules/**',
    '**/.next/**',
    '**/dist/**',
    '**/out/**',
    '**/coverage/**',
  ],
  rules: {
    // Indentation, quotes, and line length left Stylelint core. The SCSS copies live on the stylistic plugin.
    '@stylistic/scss/indentation': 2,
    '@stylistic/scss/string-quotes': 'single',
    '@stylistic/scss/max-line-length': 160,
    'comment-empty-line-before': 'never',
    'number-max-precision': null,
    'max-nesting-depth': 4,
    'selector-max-id': 1,
    'color-function-notation': 'legacy',
    // Custom properties are camelCase, matching CSS module class names.
    'custom-property-pattern': '^[a-z][a-zA-Z0-9]*$',
    'scss/dollar-variable-pattern': null,
    'alpha-value-notation': 'number',
    'scss/comment-no-empty': null,
    'scss/no-global-function-names': null,
    'no-descending-specificity': null,
    // CSS modules. The class is camelCase so the module exports styles.logoLink.
    // Kebab-case, snake_case, BEM, and SMACSS prefixes are invalid.
    'selector-class-pattern': '^[a-z][a-zA-Z0-9]*$',
    'block-no-empty': null,
    // CSS modules. :global / :local and composes are not plain CSS.
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],
    'property-no-unknown': [true, { ignoreProperties: ['composes'] }],
  },
};

export default stylelintConfig;
