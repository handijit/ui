import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import jestPlugin from 'eslint-plugin-jest';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';

export default [
  js.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
      /*
       * ⚠ `globals` LISTESI YOK ve olmamali. Onu okuyan tek kural `no-undef`
       * ve o kural asagida KAPALI (TypeScript tanimsiz tanitlayiciyi zaten
       * derleme aninda yakaliyor; typescript-eslint de TS dosyalarinda
       * `no-undef`i kapatmayi acikca oneriyor).
       *
       * Bir donem burada 21 DOM tipi ELLE listeliydi ve hicbir ise
       * yaramiyordu: her yeni DOM tipi kullanildiginda lint yapilandirmasini
       * acmak gerekiyor SANILIYORDU, oysa liste okunmuyordu bile.
       */
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      react,
      'react-hooks': reactHooks,
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      'react/jsx-key': 'error',
      'react/self-closing-comp': 'error',
      /* The same rule as `handijit/button-has-type` of `@handijitcom/config`, whose presets this package does not use. */
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXOpeningElement[name.name=/^[Bb]utton$/]:not(:has(> JSXAttribute[name.name=/^(type|href)$/]))',
          message:
            'Without a `type` a button submits the form around it: write type="button", or type="submit" when that is what it does.',
        },
      ],
    },
  },
  {
    /* ⚠ TEST DOSYALARI DA LINT EDILIR. */
    files: ['__tests__/**/*.{ts,tsx}'],
    /*
     * ⚠ Playwright spec'leri HARIC. `__tests__/e2e/` Jest degil Playwright kosuyor ve iki API ayni
     * adlari farkli sozlesmelerle tasiyor
     */
    ignores: ['__tests__/e2e/**'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: { '@typescript-eslint': tsPlugin, jest: jestPlugin },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      /*
       * `no-focused-tests` ayni siniftan ve daha sinsi: commit'lenmis bir `it.only` CI'yi yesil
       * birakir ama diger her testi SESSIZCE atlar.
       * ⚠ JEST KURALLARI, YAPILAN BIR HATADAN SONRA EKLENDI.
       */
      ...jestPlugin.configs['flat/recommended'].rules,
      'jest/valid-expect': 'error',
      /* `expectTypeOf` (expect-type) is a compile-time assertion: a test made of it asserts. */
      'jest/expect-expect': ['warn', { assertFunctionNames: ['expect', 'expectTypeOf'] }],
      'jest/no-focused-tests': 'error',
      'jest/no-identical-title': 'error',
      'jest/no-conditional-expect': 'error',
      /*
       * Bu depo `it`/`test` ikisini de kullaniyor; tek bicime zorlamak mevcut 36 dosyayi gerekcesiz
       * degistirirdi.
       */
      'jest/consistent-test-it': 'off',
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      /* ⚠ Testte `any` UYARI, uretimde HATA. */
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    /*
     * ⚠ KAPILARI ZORLAYAN BETIKLER DE LINT EDILIR. `scripts/` bir donem lint kapsaminin TAMAMEN
     * disindaydi: `check-api`, `check-contrast`…
     */
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        URL: 'readonly',
        TextEncoder: 'readonly',
        TextDecoder: 'readonly',
      },
    },
  },
  {
    /*
     * Jest'in `moduleNameMapper`i tarafindan yuklenen CommonJS saplamasi.
     * ⚠ Bu aciklama bir donem `ignores` blogunun uzerindeydi ama oradaki yol (`src/test/**`) bu
     * dosyayi GOSTERMIYORDU
     */
    files: ['__tests__/support/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { module: 'writable', require: 'readonly' },
    },
  },
  prettier,
  {
    /* ⚠ `src/test/**` KALDIRILDI: o dizin bu depoda hic var olmadi. */
    ignores: ['build/**', 'build-playground/**', 'node_modules/**', 'coverage/**'],
  },
];
