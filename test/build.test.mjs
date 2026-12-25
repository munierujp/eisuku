import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { crc32, inflateRawSync } from 'node:zlib';
import { build } from '../build.mjs';
import { fieldDates, host, parseCsv } from '../src/data.mjs';
import { escapeHtml, inlineJson, renderRow } from '../src/render.mjs';

test('CSV の BOM、改行、引用符、空欄を保持する', () => {
  const csv = '\uFEFF劇場,備考,区分\r\n"A,B","一行目\r\n""二行目""",X\r\nC,,';
  assert.deepEqual(parseCsv(csv), [
    { 劇場: 'A,B', 備考: '一行目\r\n"二行目"', 区分: 'X' },
    { 劇場: 'C', 備考: '', 区分: '' },
  ]);
  for (const invalid of ['a,a\nx,y', 'a,b\nx', 'a,b\n"x,y', 'a,b\n"x"z,y']) {
    assert.throws(() => parseCsv(invalid));
  }
});

test('日付の重複、無効な日付、掲載内容の不一致を検出する', () => {
  const row = { 公式サイト: 'https://example.org/', スクリーン: '1', 上映方式: '4DX', 座席数: '96' };
  const record = { ...row, 項目: '座席数', 掲載内容: '96', 最終確認日: '2024-02-29' };
  const dates = fieldDates([record]);
  assert.equal(dates.latest, '2024-02-29');
  assert.throws(() => dates.forScreen({ ...row, 座席数: '97' }, ['座席数']), /一致/);
  assert.throws(() => dates.checkRemaining(), /対応しない/);
  assert.deepEqual(dates.forScreen(row, ['座席数']), { 0: ['checked', '2024-02-29'] });
  dates.checkRemaining();
  assert.throws(() => fieldDates([record, record]), /重複/);
  assert.throws(() => fieldDates([{ ...record, 最終確認日: '2025-02-29' }]), /日付/);
  assert.throws(() => fieldDates([{ ...record, 掲載内容: '共通' }]), /調査日/);
});

test('出典の JSON と HTML の特殊文字を正しく扱う', () => {
  const value = { title: '例: "A,B"', url: 'https://example.org/a?b=c&d=e' };
  assert.deepEqual(JSON.parse(inlineJson(value)), value);
  assert.equal(escapeHtml('"<&>\''), '&quot;&lt;&amp;&gt;&#x27;');
  assert.throws(() => host('http://example.org/'));
  assert.throws(() => host('https://user@example.org/'));
});

test('非公式の座席表や施設案内を拒否する', () => {
  const row = {
    グループ: 'イオンシネマ', 公式サイト: 'https://www.aeoncinema.com/', 劇場: 'テスト', 都道府県: '東京都',
    上映方式: '4DX', スクリーン: '1', 座席数: '96', 座席表出典: '劇場公式',
    座席表URL: 'https://theater.aeoncinema.com/seat/',
  };
  const meta = { facility: row.公式サイト, eiga: 'https://eiga.com/', refs: [] };
  const render = (r, m) => renderRow(r, m, {}, ['グループ', '劇場', '都道府県', 'スクリーン', '上映方式']);
  assert.match(render(row, meta), /class="seatmap"/);
  assert.throws(() => render({ ...row, 座席表URL: 'https://example.org/' }, meta), /公式座席表/);
  assert.throws(() => render(row, { ...meta, facility: 'https://example.org/' }), /施設案内/);
});

test('公開用 HTML、単体 HTML と ZIP の各ファイルを照合する', t => {
  const dir = mkdtempSync(join(tmpdir(), 'eisuku-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  build(dir);
  const read = name => readFileSync(join(dir, name));
  const site = read('site/index.html').toString();
  const preview = read('screenx.html').toString();
  const screens = parseCsv(readFileSync(new URL('../data/screens.csv', import.meta.url), 'utf8'));
  assert.equal(site.match(/<tr data-refs=/g).length, screens.length);
  assert.match(preview, /href="data:image\/x-icon;base64,/);
  assert.match(site, /href="favicon.ico"/);
  assert.equal(site.slice(site.indexOf('<header>')), preview.slice(preview.indexOf('<header>')));

  const zip = read('eisuku-site.zip');
  const end = zip.length - 22;
  assert.equal(zip.readUInt32LE(end), 0x06054b50);
  const names = new Set(['index.html', 'eisuku-ogp.png', 'favicon.ico', 'favicon.svg', 'icon-32.png', 'apple-touch-icon.png']);
  assert.equal(zip.readUInt16LE(end + 10), names.size);
  let pos = zip.readUInt32LE(end + 16);
  while (pos < end) {
    assert.equal(zip.readUInt32LE(pos), 0x02014b50);
    const length = zip.readUInt16LE(pos + 28);
    const name = zip.toString('utf8', pos + 46, pos + 46 + length);
    assert(names.delete(name), name);
    const offset = zip.readUInt32LE(pos + 42);
    assert.equal(zip.readUInt32LE(offset), 0x04034b50);
    const start = offset + 30 + length;
    const data = inflateRawSync(zip.subarray(start, start + zip.readUInt32LE(pos + 20)));
    assert.equal(crc32(data), zip.readUInt32LE(pos + 16));
    assert(data.equals(read('site/' + name)), name);
    pos += 46 + length;
  }
  assert.equal(names.size, 0);
  assert.equal(pos, end);
});
