import assert from 'node:assert/strict'

/**
 * 引用符内のカンマ、改行、二重引用符を保持してCSVを読み込む。
 * @param {string} text - UTF-8のCSV本文
 * @param {string} [name] - エラーに表示するファイル名
 * @returns {Record<string, string>[]} 見出しをキーとする各行
 */
export function parseCsv (text, name = 'CSV') {
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n?|\n|$)/y
  field.lastIndex = text.startsWith('\u{FEFF}') ? 1 : 0
  let columns
  const rows = []
  let row = []
  while (field.lastIndex < text.length) {
    const cell = field.exec(text)
    assert.ok(cell, `${name} の引用符が不正です（${rows.length + 2}行目）`)
    const [, quoted, plain, separator] = cell
    row.push(quoted === undefined ? plain : quoted.replaceAll('""', '"'))
    if (separator === ',') {
      if (field.lastIndex < text.length) continue
      row.push('')
    }
    if (!columns) {
      columns = row
      assert.ok(columns.every(Boolean) && new Set(columns).size === columns.length, `${name} の列名が不正です`)
    } else if (row.length !== 1 || row[0] !== '') {
      assert.equal(row.length, columns.length, `${name} の列数が不正です（${rows.length + 2}行目）`)
      rows.push(Object.fromEntries(columns.map((key, i) => [key, row[i]])))
    }
    row = []
  }
  assert.ok(rows.length, `${name} にデータがありません`)
  return rows
}

/**
 * 出典URLが認証情報を含まないHTTPSか確認する。
 * @param {string} url - 確認するURL
 * @returns {string} ホスト名
 */
export function host (url) {
  const parsed = new URL(url)
  assert.ok(parsed.protocol === 'https:' && !parsed.username && !parsed.password, `URLを確認してください ${url}`)
  return parsed.hostname
}

/**
 * 区切り文字などを含むフィールドをCSV用に引用する。
 * @param {string} value - 項目の値
 * @returns {string} CSVの1フィールド
 */
function quote (value) {
  assert.equal(typeof value, 'string')
  return /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value
}

/**
 * 表計算ソフト向けにBOM付きのCSVを生成する。
 * @param {Record<string, string>[]} records - 文字列のレコード
 * @param {string[]} [columns] - 出力する列の順序
 * @returns {string} CSV本文
 */
export function encodeCsv (records, columns = Object.keys(records[0])) {
  const lines = [columns, ...records.map(row => columns.map(key => row[key]))]
  return '\u{FEFF}' + lines.map(line => line.map(value => quote(value)).join(',')).join('\n') + '\n'
}
