import assert from 'node:assert/strict';

// UTF-8 CSV。引用符内のカンマ、改行、二重引用符を保持する。
export function parseCsv(text, name = 'CSV') {
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n?|\n|$)/y;
  field.lastIndex = text.startsWith('\uFEFF') ? 1 : 0;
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

export function host(url) {
  const parsed = new URL(url);
  assert(parsed.protocol === 'https:' && !parsed.username && !parsed.password, `URLを確認してください ${url}`);
  return parsed.hostname;
}

function dateKey(row, column) {
  return JSON.stringify([row.公式サイト, row.スクリーン, row.上映方式, column]);
}

export function fieldDates(records) {
  const fields = { 最終確認日: 'checked', 最終調査日: 'research', 掲載記録日: 'record' };
  const unresolved = new Set(['未確認', '共通', '休止情報', 'デジタル（詳細不明）']);
  const dates = new Map();
  let latest = '';
  for (const row of records) {
    const key = dateKey(row, row.項目);
    const names = Object.keys(fields).filter(name => row[name]);
    assert(names.length === 1 && !dates.has(key), `日付が空か重複しています ${key}`);
    const kind = fields[names[0]];
    const iso = row[names[0]];
    const date = new Date(iso);
    assert(/^\d{4}-\d\d-\d\d$/.test(iso) && Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === iso, `日付が不正です ${key} ${iso}`);
    if (kind === 'checked') {
      assert(!unresolved.has(row.掲載内容), `未確認の値には調査日か掲載記録日を指定してください ${key}`);
      if (iso > latest) latest = iso;
    }
    dates.set(key, { value: row.掲載内容, kind, iso });
  }

  return {
    latest,
    forScreen(row, headers) {
      const stamps = {};
      for (const [index, column] of headers.entries()) {
        const key = dateKey(row, column);
        const stamp = dates.get(key);
        if (!stamp) continue;
        assert.equal(row[column], stamp.value, `日付の掲載内容が一致しません ${key}`);
        stamps[index] = [stamp.kind, stamp.iso];
        dates.delete(key);
      }
      return stamps;
    },
    checkRemaining() {
      assert.equal(dates.size, 0, `一覧に対応しない日付があります ${dates.keys().next().value}`);
    },
  };
}
