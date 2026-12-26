import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import nodePath from 'node:path'
import test from 'node:test'
import { crc32, inflateRawSync } from 'node:zlib'
import { loadTheaters, screenRecord, headers } from '../src/theaters.mjs'
import { packageNotices } from '../scripts/licenses.mjs'
import { packageSite } from '../scripts/package.mjs'
import { build } from '../build.mjs'
import { description, shortDescription } from '../src/metadata.mjs'
import { encodeCsv, host, parseCsv } from '../src/data.mjs'
import { escapeHtml, inlineJson, renderRow } from '../src/render.mjs'

test('CSV の BOM、改行、引用符、空欄を保持する', () => {
  const csv = '\u{FEFF}劇場,備考,区分\r\n"A,B","一行目\r\n""二行目""",X\r\nC,,'
  assert.deepEqual(parseCsv(csv), [
    { 劇場: 'A,B', 備考: '一行目\r\n"二行目"', 区分: 'X' },
    { 劇場: 'C', 備考: '', 区分: '' },
  ])
  for (const invalid of ['a,a\nx,y', 'a,b\nx', 'a,b\n"x,y', 'a,b\n"x"z,y']) {
    assert.throws(() => parseCsv(invalid))
  }
})

/**
 * 各テストで独立した劇場データを読み込む。
 * @returns {object} つくばの劇場データ
 */
function fixture () {
  return JSON.parse(readFileSync(new URL('../data/theaters/08-ibaraki/us-cinemas-tsukuba.json', import.meta.url), 'utf8'))
}

test('1項目を編集すると値・確認日・出典がそろって反映される', () => {
  const theater = fixture()
  const screen = theater.screens[0]
  const url = 'https://example.org/seats'
  theater.sources['座席の資料'] = url
  screen.seats = { value: 123, checkedAt: '2024-02-29', method: '公式案内', sources: ['座席の資料'] }
  const { row, meta, stamps, dates } = screenRecord(theater, screen)
  const i = headers.indexOf('座席数')
  assert.equal(row.座席数, '123')
  assert.deepEqual(stamps[i], ['checked', '2024-02-29'])
  assert.deepEqual(meta.refs[meta.citations[i][0]], ['座席の資料', url])
  assert.equal(dates.find(item => item.項目 === '座席数').掲載内容, '123')
})

test('無効な日付、存在しない出典、項目名の誤りを検出する', () => {
  const theater = fixture()
  const screen = theater.screens[0]
  const initial = { value: 100, sources: ['テスト資料'], checkedAt: '2024-02-29', method: '劇場公式' }
  theater.sources['テスト資料'] = 'https://example.org/test'
  const make = seats => screenRecord(theater, { ...screen, seats: { ...initial, ...seats } })
  assert.throws(() => make({ recordedAt: '2024-02-29' }), /日付/)
  assert.throws(() => make({ checkedAt: '2025-02-29' }), /日付/)
  assert.throws(() => make({ sources: ['存在しない資料'] }), /未定義/)
  assert.throws(() => make({ checkedOn: '2024-02-29' }), /項目名/)
  assert.throws(() => make({ value: 0 }), /正の整数/)
  assert.throws(() => screenRecord(theater, { ...screen, ratio: { ...initial, value: '未確認' } }), /調査日/)
})

test('CSV出力で引用符、改行、空欄を保持する', () => {
  const records = [{ name: '東京,大阪', notes: String.raw`座席"1"\n次の行`, other: '' }]
  assert.deepEqual(parseCsv(encodeCsv(records)), records)
})

test('出典の JSON と HTML の特殊文字を正しく扱う', () => {
  const value = { title: '例: "A,B"', url: 'https://example.org/a?b=c&d=e' }
  assert.deepEqual(JSON.parse(inlineJson(value)), value)
  assert.equal(escapeHtml('"<&>\''), '&quot;&lt;&amp;&gt;&#x27;')
  // eslint-disable-next-line unicorn/prefer-https -- HTTPを拒否するテスト
  assert.throws(() => host('http://example.org/'))
  assert.throws(() => host('https://user@example.org/'))
})

const render = (r, m) => renderRow(r, m, {}, headers.slice(0, 5))

test('非公式の座席表や施設案内を拒否する', () => {
  const row = {
    グループ: 'イオンシネマ',
    公式サイト: 'https://www.aeoncinema.com/',
    劇場: 'テスト',
    都道府県: '東京都',
    上映方式: '4DX',
    スクリーン: '1',
    座席数: '96',
    座席表出典: '劇場公式',
    座席表URL: 'https://theater.aeoncinema.com/seat/',
  }
  const meta = { facility: row.公式サイト, eiga: 'https://eiga.com/', refs: [] }
  assert.match(render(row, meta), /class="seatmap"/)
  assert.throws(() => render({ ...row, 座席表URL: 'https://example.org/' }, meta), /公式座席表/)
  assert.throws(() => render(row, { ...meta, facility: 'https://example.org/' }), /施設案内/)
})

test('パッケージと README の説明がサイトの短文・長文と一致する', () => {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  assert.equal(manifest.description, shortDescription)
  assert.ok(readme.includes(description))
})

test('単体 HTML と CSV を劇場データと照合する', t => {
  const dir = mkdtempSync(nodePath.join(tmpdir(), 'sukuera-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  build(dir)
  const read = name => readFileSync(nodePath.join(dir, name))
  const preview = read('screenx.html').toString()
  const license = readFileSync(nodePath.join(import.meta.dirname, '../LICENSE'), 'utf8').trim()
  const notices = preview.match(/<!--\nスクエラ\n\n([\s\S]*?)-->/)?.[1]
  assert.ok(notices?.includes(license))
  assert.ok(notices.includes('Simple Icons v13'))
  assert.ok(!preview.includes('/comparison/LICENSE.txt'))
  assert.ok(preview.includes('<p>' + description + '</p>'))
  assert.match(preview, /<title>スクエラ<\/title>/)
  assert.match(preview, /<meta property="og:title" content="スクエラ">/)
  assert.match(preview, /<meta name="twitter:title" content="スクエラ">/)
  assert.match(preview, /<meta property="og:site_name" content="スクエラ">/)
  const entries = loadTheaters(nodePath.join(import.meta.dirname, '../data/theaters'))
  const screens = parseCsv(read('screens.csv').toString())
  assert.deepEqual(screens, entries.map(item => item.row))
  assert.deepEqual(parseCsv(read('dates.csv').toString()), entries.flatMap(item => item.dates))
  assert.equal(preview.match(/<tr data-refs=/g).length, screens.length)
  assert.match(preview, /href="data:image\/x-icon;base64,/)
})

test('ライセンス一覧や許諾文が欠けていると生成を中止する', () => {
  assert.throws(() => packageNotices([]), /一覧が空/)
  assert.throws(() => packageNotices([{ name: 'example', version: '1.0.0', text: ' ' }]), /example@1\.0\.0/)
})

test('公開用 ZIP を展開するとフォルダー構成と内容が一致する', t => {
  const dir = mkdtempSync(nodePath.join(tmpdir(), 'sukuera-site-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  mkdirSync(nodePath.join(dir, '_nuxt'))
  writeFileSync(nodePath.join(dir, 'index.html'), '<title>スクエラ</title>')
  writeFileSync(nodePath.join(dir, '_nuxt', 'app.js'), 'const ok = true')
  assert.throws(() => packageSite(dir), /ライセンス/)
  mkdirSync(nodePath.join(dir, 'comparison'))
  writeFileSync(nodePath.join(dir, 'comparison/LICENSE.txt'), 'ライセンス本文')
  const zip = packageSite(dir)
  const end = zip.length - 22
  assert.equal(zip.readUInt32LE(end), 0x06054B50)
  const names = new Set(['index.html', '_nuxt/app.js', 'comparison/LICENSE.txt'])
  assert.equal(zip.readUInt16LE(end + 10), names.size)
  let pos = zip.readUInt32LE(end + 16)
  while (pos < end) {
    assert.equal(zip.readUInt32LE(pos), 0x02014B50)
    const length = zip.readUInt16LE(pos + 28)
    const name = zip.toString('utf8', pos + 46, pos + 46 + length)
    assert.ok(names.delete(name), name)
    const offset = zip.readUInt32LE(pos + 42)
    assert.equal(zip.readUInt32LE(offset), 0x04034B50)
    const start = offset + 30 + length
    const data = inflateRawSync(zip.subarray(start, start + zip.readUInt32LE(pos + 20)))
    assert.equal(crc32(data), zip.readUInt32LE(pos + 16))
    const original = readFileSync(nodePath.join(dir, name))
    assert.ok(data.equals(original), name)
    pos += 46 + length
  }
  assert.equal(names.size, 0)
  assert.equal(pos, end)
})
