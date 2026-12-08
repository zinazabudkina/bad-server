const js = require('@eslint/js')
const tsParser = require('@typescript-eslint/parser')
const tsPlugin = require('@typescript-eslint/eslint-plugin')
const importPlugin = require('eslint-plugin-import')
const prettier = require('eslint-config-prettier')
const globals = require('globals')

module.exports = [
    {
        ignores: ['dist/**', 'node_modules/**', '**/@types/**'],
    },

    js.configs.recommended,

    ...tsPlugin.configs['flat/recommended'],

    {
        files: ['src/**/*.ts'],

        languageOptions: {
            parser: tsParser,
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.node,
                ...globals.es2021,
            },
        },

        plugins: {
            import: importPlugin,
        },

        settings: {
            'import/resolver': {
                node: {
                    extensions: ['.ts', '.js', '.json'],
                },
            },
            'import/extensions': ['.js', '.ts'],
        },

        rules: {
            'no-shadow': 'off',
            'import/prefer-default-export': 'off',
            'no-console': 'off',
            'consistent-return': 'off',
            'func-names': 'off',

            '@typescript-eslint/no-shadow': 'warn',

            'import/extensions': [
                'error',
                'ignorePackages',
                {
                    js: 'never',
                    ts: 'never',
                },
            ],

            'import/no-cycle': 'error',
            'import/no-unresolved': 'error',
            'import/no-duplicates': 'error',
            'import/no-extraneous-dependencies': 'error',

            'no-underscore-dangle': [
                'error',
                {
                    allow: ['_id'],
                },
            ],

            'no-unused-vars': 'off',

            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    args: 'all',
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                },
            ],
        },
    },

    prettier,
]