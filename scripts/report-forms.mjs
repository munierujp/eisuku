import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { escapeHtml } from '../src/render.mjs'

/**
 * GitHubのIssueフォームと同じ選択肢・入力例・必須指定を使う。
 * @param {object} field - Issueフォームの入力項目
 * @returns {string} ラベル付きの入力欄
 */
function renderField (field) {
  const { id, type, attributes, validations } = field
  assert.match(id, /^[a-z_]+$/)
  assert.ok(['input', 'textarea', 'dropdown'].includes(type), id)
  const required = validations?.required
  const attrs = 'name="' + id + '"' + (required ? ' required' : '')
  const placeholder = 'placeholder="' + escapeHtml(attributes.placeholder ?? '') + '"'
  let control
  if (type === 'dropdown') {
    const options = attributes.options.map(option => '<option>' + escapeHtml(option) + '</option>')
    control = '<select ' + attrs + '><option value="">選択</option>' + options.join('') + '</select>'
  } else if (type === 'textarea') {
    control = '<textarea ' + attrs + ' rows="2" ' + placeholder + '></textarea>'
  } else {
    const inputType = id === 'reference_url' ? 'url' : 'text'
    control = '<input type="' + inputType + '" ' + attrs + ' ' + placeholder + '>'
  }
  const label = '<b>' + escapeHtml(attributes.label) + '</b>' + (required ? '' : '（任意）')
  return '<label>' + label + control + '</label>'
}

/**
 * 報告の種類ごとにサイトと単体HTMLで共有するフォームを生成する。
 * @returns {string} スクエラの報告フォーム
 */
export function reportForms () {
  return ['02-information', '01-correction', '03-bug'].map(file => {
    const url = new URL('../.github/ISSUE_TEMPLATE/' + file + '.yml', import.meta.url)
    const { name, body } = parse(readFileSync(url, 'utf8'))
    const fields = body.filter(field => field.type !== 'markdown').map(field => renderField(field))
    const kind = file.split('-', 2)[1]
    return '<form id="report-' + kind + '" method="dialog" aria-label="' + escapeHtml(name) + '" hidden>\n' +
      fields.join('\n') + '\n<button type="submit">下書きを確認</button>\n</form>'
  }).join('\n')
}
