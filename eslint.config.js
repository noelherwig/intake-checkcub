// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const boundaries = require('eslint-plugin-boundaries');
const prettier = require('eslint-config-prettier');
const vitest = require('@vitest/eslint-plugin');
const jsdoc = require('eslint-plugin-jsdoc');
const stylistic = require('@stylistic/eslint-plugin');
const oneFunctionPerFile = require('./eslint-rules/one-function-per-file');
const componentFolder = require('./eslint-rules/component-folder');
const templateNoLogic = require('./eslint-rules/template-no-logic');

/** Matches describe(), describe.only() and describe.skip() calls in test files. */
const DESCRIBE_CALL = '[callee.name="describe"], [callee.object.name="describe"]';

/**
 * Blocks JavaScript private members (`#name`). The project uses the TypeScript `private` keyword.
 * Each block that sets `no-restricted-syntax` must include this entry, because ESLint replaces
 * the options of a rule and does not merge them.
 */
const NO_PRIVATE_IDENTIFIER = {
  selector: 'PrivateIdentifier',
  message: 'Write a `private` member, not a `#` member.',
};

/**
 * Blocks imports of the mock API. Only the running app uses it (ADR-0007). Each block that sets
 * `no-restricted-imports` must include this pattern, because ESLint replaces the options.
 */
const NO_MOCK_API_IMPORT = {
  group: ['**/mock-api', '**/mock-api/**'],
  message: 'Only the running app uses the mock API. Tests own their data.',
};

/**
 * Local rule: coverage-ignore comments are not allowed.
 * Change the design of untestable code or remove it. Do not hide it from the report.
 */
const noCoverageIgnore = {
  meta: {
    type: 'problem',
    messages: {
      forbidden: 'Coverage-ignore comments are not allowed. Test this code, or remove it.',
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (/\b(v8|c8|istanbul)\s+ignore\b/.test(comment.value)) {
            context.report({ loc: comment.loc ?? { line: 1, column: 0 }, messageId: 'forbidden' });
          }
        }
      },
    };
  },
};

module.exports = defineConfig([
  {
    ignores: [
      'dist/**',
      'coverage/**',
      '.angular/**',
      'playwright-report/**',
      'test-results/**',
      '.features-gen/**',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    processor: angular.processInlineTemplates,
    plugins: {
      local: {
        rules: {
          'no-coverage-ignore': noCoverageIgnore,
          'one-function-per-file': oneFunctionPerFile,
          'component-folder': componentFolder,
        },
      },
    },
    rules: {
      'local/no-coverage-ignore': 'error',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
    },
  },
  {
    // No inline eslint-disable comments in application code.
    files: ['src/**/*.ts', 'src/**/*.html', 'mock-api/**/*.ts'],
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' },
  },
  {
    // Architecture boundaries for application code.
    files: ['src/**/*.ts', 'mock-api/**/*.ts'],
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.json' } },
      'boundaries/elements': [
        { type: 'core', pattern: 'src/app/core' },
        // One element for each page: the route targets (ADR-0010).
        { type: 'page', pattern: 'src/app/pages/*' },
        { type: 'feature', pattern: 'src/app/features/*' },
        { type: 'shared', pattern: 'src/app/shared' },
        { type: 'testing', pattern: 'src/testing' },
        { type: 'ui', pattern: 'libs/ui/*' },
        // The mock API: the stand-in backend of the running app (ADR-0007). It is not part of src.
        { type: 'mock-api', pattern: 'mock-api' },
      ],
      'boundaries/files': [
        { pattern: '**/*.spec.ts', category: 'test' },
        // Root files: app.ts, app.config.ts, app.routes.ts
        { pattern: 'src/app/*.ts', category: 'root' },
        // The bootstrap file of the real app. The mock API entry point loads it.
        { pattern: 'src/main.ts', category: 'entry' },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { file: { categories: 'root' } },
              allow: { to: { element: { types: ['page', 'core', 'feature', 'shared', 'ui'] } } },
            },
            {
              from: { file: { categories: ['root', 'entry'] } },
              allow: { to: { file: { categories: 'root' } } },
            },
            {
              from: { element: { type: 'core' } },
              allow: { to: { element: { types: ['core', 'shared', 'ui'] } } },
            },
            {
              // A page does not import a different page.
              from: { element: { type: 'page' } },
              allow: { to: { element: { types: ['feature', 'core', 'shared', 'ui'] } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { types: ['core', 'shared', 'ui'] } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { types: ['shared', 'ui'] } } },
            },
            {
              from: { file: { categories: 'test' } },
              allow: { to: { element: { type: 'testing' } } },
            },
            {
              // The direction is always mock-api → src. The mock API loads the bootstrap file.
              from: { element: { type: 'mock-api' } },
              allow: { to: { file: { categories: 'entry' } } },
            },
            {
              // The mock API uses only types from the app, such as the API contract. Write
              // `import type { … }`. The inline form `import { type … }` counts as a value import.
              from: { element: { type: 'mock-api' } },
              allow: {
                to: { element: { types: ['core', 'feature', 'shared'] } },
                dependency: { kind: 'type' },
              },
            },
            {
              from: { element: { type: 'mock-api' } },
              disallow: {
                to: { element: { types: ['core', 'feature', 'shared'] } },
                dependency: { kind: 'value' },
              },
              message:
                'The mock API imports only types from the app. Write `import type { … }`, not `import { type … }`.',
            },
          ],
        },
      ],
    },
  },
  {
    // Only the running app uses the mock API. Each test defines its own API data (ADR-0007).
    files: ['src/**/*.ts', 'e2e/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [NO_MOCK_API_IMPORT] }],
    },
  },
  {
    // A page is thin: it does not inject, store or load data. A feature owns that (ADR-0010).
    files: ['src/app/pages/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [NO_MOCK_API_IMPORT],
          paths: [
            {
              name: '@angular/core',
              importNames: ['inject', 'signal', 'computed', 'linkedSignal', 'resource', 'effect'],
              message: 'A page has no state. Put the state in a feature component (ADR-0010).',
            },
            {
              name: '@angular/core/rxjs-interop',
              message: 'A page has no state. Put the state in a feature component (ADR-0010).',
            },
            {
              name: '@angular/common/http',
              message: 'A page does not load data. Put the request in a feature (ADR-0010).',
            },
          ],
        },
      ],
    },
  },
  {
    // JSDoc on each exported function, class and type, and on the public methods of exported
    // classes. Private helpers do not need JSDoc. This does not apply to libs/ui (generated code).
    files: ['src/**/*.ts', 'e2e/**/*.ts', 'mock-api/**/*.ts'],
    extends: [jsdoc.configs['flat/recommended-typescript-error']],
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          // Without this option, lint-staged (eslint --fix) adds empty comments.
          enableFixer: false,
          // Only exported code needs JSDoc. Private helpers do not need JSDoc. Inline callbacks
          // (arguments, object properties such as loadComponent or factory) do not need JSDoc.
          require: { FunctionDeclaration: false },
          contexts: [
            ':matches(ExportNamedDeclaration, ExportDefaultDeclaration) > FunctionDeclaration',
            'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression)',
            ':matches(ExportNamedDeclaration, ExportDefaultDeclaration) > ClassDeclaration',
            'ExportNamedDeclaration > TSInterfaceDeclaration',
            'ExportNamedDeclaration > TSTypeAliasDeclaration',
            // Public methods of exported classes. Constructors are not methods.
            ':matches(ExportNamedDeclaration, ExportDefaultDeclaration) > ClassDeclaration > ClassBody > MethodDefinition[kind!="constructor"]:not([accessibility="private"], [accessibility="protected"], [key.type="PrivateIdentifier"])',
          ],
        },
      ],
      'jsdoc/require-description': ['error', { contexts: ['any'] }],
      'jsdoc/require-description-complete-sentence': 'error',
      // One empty line between the summary and the tags.
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
    },
  },
  {
    // Helpers in test files do not need JSDoc.
    files: ['src/**/*.spec.ts'],
    rules: { 'jsdoc/require-jsdoc': 'off' },
  },
  {
    // Descriptive names. ESLint checks two parts: boolean names start with is, has, should or can,
    // and generic names are not allowed. Review checks the rest (the name says what it holds and
    // names its subject; a function name starts with a verb, or with "to" for a conversion).
    files: ['src/**/*.ts', 'e2e/**/*.ts', 'mock-api/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        {
          // Generic names, event names such as onClick or handleSave, and a $ suffix. A name tells
          // the result of the code, not the event or the type.
          selector: ['variable', 'parameter', 'classProperty', 'function', 'classMethod'],
          format: null,
          custom: {
            regex:
              '^((result|results|data|value|values|item|items|temp|tmp|obj|res|ret|val|info|flag|isValid|[a-z])|(on|handle)[A-Z]\\w*|.+\\$)$',
            match: false,
          },
        },
        {
          selector: ['variable', 'parameter'],
          types: ['boolean'],
          format: ['PascalCase'],
          prefix: ['is', 'has', 'should', 'can'],
          leadingUnderscore: 'allow',
          custom: { regex: '\\$$', match: false },
        },
        {
          // No $ suffix, also not for an observable. The name says what the code gives.
          selector: ['objectLiteralProperty', 'typeProperty'],
          format: null,
          custom: { regex: '\\$$', match: false },
        },
        {
          // Angular's ErrorHandler interface requires the name handleError.
          selector: 'classMethod',
          filter: { regex: '^handleError$', match: true },
          format: null,
        },
        {
          // Destructured names come from the API that gives them. They also get no $ suffix.
          selector: ['variable', 'parameter'],
          modifiers: ['destructured'],
          format: null,
          custom: { regex: '\\$$', match: false },
        },
      ],
    },
  },
  {
    // Private members use the TypeScript `private` keyword. This does not apply to libs/ui.
    files: ['src/**/*.ts', 'e2e/**/*.ts', 'mock-api/**/*.ts'],
    rules: { 'no-restricted-syntax': ['error', NO_PRIVATE_IDENTIFIER] },
  },
  {
    // The top-level routes load only pages (ADR-0010). \x2F is a slash in the selector regex.
    files: ['src/app/app.routes.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          selector: String.raw`ImportExpression > Literal[value!=/^(\.\x2F|@)pages\x2F/]`,
          message: 'The top-level routes load only pages from src/app/pages (ADR-0010).',
        },
      ],
    },
  },
  {
    // One function per file, named after the file, with its own spec file. No barrel files.
    files: ['src/app/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: { 'local/one-function-per-file': 'error' },
  },
  {
    // Each component has its own folder, a separate template file and its own spec file.
    files: ['src/app/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'local/component-folder': 'error',
      '@angular-eslint/component-max-inline-declarations': ['error', { template: 0 }],
    },
  },
  {
    // The Spartan CLI generates the helm code. Keep the Spartan conventions there.
    files: ['libs/ui/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': 'off',
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/no-input-rename': 'off',
      '@angular-eslint/no-output-rename': 'off',
      '@typescript-eslint/explicit-member-accessibility': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  {
    files: ['**/*.spec.ts', 'e2e/**/*.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    plugins: { local: { rules: { 'template-no-logic': templateNoLogic } } },
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      // A template reads signals. Logic goes to a computed signal in the component.
      'local/template-no-logic': 'error',
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      globals: {
        require: 'readonly',
        module: 'writable',
        __dirname: 'readonly',
        process: 'readonly',
        console: 'readonly',
      },
    },
  },
  prettier,
  {
    // An empty line after each block statement when a different statement follows. This does not
    // apply to libs/ui (generated code).
    files: ['**/*.{ts,js,mjs,cjs,mts}'],
    ignores: ['libs/ui/**'],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: 'block-like', next: '*' },
      ],
    },
  },
  {
    // Unit and integration tests: arrange, act and assert blocks, one case per test.
    // This block comes after `prettier`. eslint-config-prettier turns off the vitest padding rules.
    // These rules only add empty lines. They do not conflict with Prettier.
    files: ['src/**/*.spec.ts'],
    plugins: { vitest },
    rules: {
      'vitest/padding-around-describe-blocks': 'error',
      'vitest/padding-around-test-blocks': 'error',
      'vitest/padding-around-expect-groups': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/expect-expect': 'error',
      'vitest/valid-title': [
        'error',
        {
          mustMatch: {
            it: ['^should ', 'Start every test name with "should".'],
            test: ['^should ', 'Start every test name with "should".'],
          },
        },
      ],
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          // The top-level describe has the name of the code under test, for example getLatestMeetingDate.
          // A nested describe names a behaviour and starts with a capital letter.
          selector: `:matches(${DESCRIBE_CALL}) :matches(${DESCRIBE_CALL}) > Literal.arguments:first-child[value=/^[^A-Z]/]`,
          message: 'Start the name of a nested describe with a capital letter: "Failed save".',
        },
        {
          selector: 'MemberExpression[property.name="each"]',
          message: 'Write one test per case. Do not use it.each, test.each or describe.each.',
        },
        {
          selector: `:matches(${DESCRIBE_CALL}) > :function > BlockStatement > :matches(FunctionDeclaration, ClassDeclaration)`,
          message: 'Do not put helpers in a describe. Put them at the bottom of the file.',
        },
        {
          selector: `:matches(${DESCRIBE_CALL}) > :function > BlockStatement > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression).init`,
          message: 'Do not put helpers in a describe. Put them at the bottom of the file.',
        },
        {
          selector:
            'Program > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression).init',
          message: 'Write helpers as function declarations: function name() {}.',
        },
        {
          selector: 'Program > ClassDeclaration',
          message: 'Write helpers as function declarations, not as classes.',
        },
        {
          selector: `Program > FunctionDeclaration ~ ExpressionStatement > CallExpression.expression:matches(${DESCRIBE_CALL})`,
          message: 'Put helper functions at the bottom of the file, after the describe blocks.',
        },
        {
          selector: `Program > ExpressionStatement:has(> CallExpression.expression:matches(${DESCRIBE_CALL})) ~ VariableDeclaration`,
          message: 'Put shared constants at the top of the file, before the describe blocks.',
        },
      ],
      'no-warning-comments': ['error', { terms: ['arrange', 'act', 'assert'], location: 'start' }],
    },
  },
]);
