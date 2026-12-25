import { defineConfig } from 'eslint/config'
import { munieru } from '@munierujp/eslint-config'
import globals from 'globals'

export default defineConfig([
  { ignores: ['build/**'] },
  ...munieru({ ts: true }),
  {
    files: ['**/*.mjs', 'src/*.js'],
    rules: {
      // 既存コードのセミコロンと名前付きインポートを維持する。
      '@stylistic/semi': ['error', 'always'],
      'unicorn/import-style': 'off',
      'unicorn/consistent-assert': 'off',
      // 公開APIを持たない内部スクリプト。既存のJSDocは検査する。
      'jsdoc/require-jsdoc': 'off'
    }
  },
  {
    files: ['src/*.js'],
    rules: {
      // モーダルの表示ごとにハンドラを差し替える。リスナーの累積を防ぐ。
      'unicorn/prefer-add-event-listener': 'off',
      // 日本語の全角空白やブラウザー API で使う null はそのまま扱う。
      'unicorn/prefer-escaped-irregular-whitespace': 'off',
      'unicorn/no-null': 'off',
      // getHTML 非対応のブラウザーでもカードを生成する。
      'unicorn/prefer-dom-node-html-methods': 'off'
    },
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, GROUP_ICON_DATA: 'readonly' }
    }
  },
  {
    files: ['checks/browser.mjs'],
    languageOptions: { globals: globals.browser },
    rules: {
      // 関数をページに注入するためヘルパーを関数内に置き、表示テキストを検査する。
      'unicorn/consistent-function-scoping': 'off',
      'unicorn/prefer-dom-node-text-content': 'off'
    }
  }
])
