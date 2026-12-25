import assert from 'node:assert/strict';

// UTF-8 CSV。引用符内のカンマ、改行、二重引用符を保持する。
export function parseCsv (text, name = 'CSV') {
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n?|\n|$)/y;
  field.lastIndex = text.startsWith('\u{FEFF}') ? 1 : 0;
  let columns;
  const rows = [];
  let row = [];
  while (field.lastIndex < text.length) {
    const cell = field.exec(text);
    assert(cell, `${name} の引用符が不正です（${rows.length + 2}行目）`);
    const [, quoted, plain, separator] = cell;
    row.push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    if (separator === ',') {
      if (field.lastIndex < text.length) continue;
      row.push('');
    }
    if (!columns) {
      columns = row;
      assert(columns.every(Boolean) && new Set(columns).size === columns.length, `${name} の列名が不正です`);
    } else if (row.length !== 1 || row[0] !== '') {
      assert.equal(row.length, columns.length, `${name} の列数が不正です（${rows.length + 2}行目）`);
      rows.push(Object.fromEntries(columns.map((key, i) => [key, row[i]])));
    }
    row = [];
  }
  assert(rows.length, `${name} にデータがありません`);
  return rows;
}

export function host (url) {
  const parsed = new URL(url);
  assert(parsed.protocol === 'https:' && !parsed.username && !parsed.password, `URLを確認してください ${url}`);
  return parsed.hostname;
}

function quote (value) {
  assert.equal(typeof value, 'string');
  return /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

export function encodeCsv (records, columns = Object.keys(records[0])) {
  const lines = [columns, ...records.map(row => columns.map(key => row[key]))];
  return '\u{FEFF}' + lines.map(line => line.map(value => quote(value)).join(',')).join('\n') + '\n';
}
