import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import nodePath from 'node:path'
import { description } from './src/metadata.mjs'
import { encodeCsv } from './src/data.mjs'
import { loadTheaters, csvColumns, comparisonEffects, headers } from './src/theaters.mjs'
import { escapeHtml, formats, inlineJson, standalonePage, renderRow, seatIcon } from './src/render.mjs'

const effectLabels = new Map([
  ['ミスト', '水'], ['泡', 'バブル'],
  ['耳・首元', '耳・首元への風'], ['足元', '足元への刺激'], ['背中', '背中への刺激'],
])
const root = import.meta.dirname
const read = name => readFileSync(nodePath.join(root, name), 'utf8')
const asset = name => readFileSync(nodePath.join(root, 'assets', name))

const json = name => JSON.parse(read('data/' + name))

/**
 * グループごとの画像形式を検証し、表示に使うURLを決める。
 * @param {(image: object) => string} [saveIcon] - 画像を別ファイルに出力する場合の処理
 * @returns {Record<string, string>} グループ名ごとの画像URL
 */
function groupIcons (saveIcon) {
  const signatures = [
    ['\u{0}\u{0}\u{1}\u{0}', 'x-icon'], ['\u{89}PNG', 'png'], ['\u{FF}\u{D8}', 'jpeg'],
    ['<?xml', 'svg+xml'], ['<svg', 'svg+xml'],
  ]
  const icons = {}
  const groups = Object.entries(json('groups.json'))
  for (const [name, key] of groups) {
    assert.ok(/^[a-z0-9_-]+$/i.test(key), name)
    const data = asset(`groups/${key}.icon`)
    const start = data.toString('latin1', 0, 5)
    const match = signatures.find(([prefix]) => start.startsWith(prefix))
    assert.ok(match, `ロゴの形式が不明です ${name}`)
    icons[name] = saveIcon ? saveIcon({ key, type: match[1], data }) : `data:image/${match[1]};base64,${data.toString('base64')}`
  }
  return icons
}

/**
 * Nuxtと単体HTMLで同じデータ検証とHTML生成を使う。
 * @param {(image: object) => string} [saveIcon] - グループ画像の保存処理
 * @returns {object} 表示用の値、行ごとのHTML、CSVの元データ
 */
export function comparisonData (saveIcon) {
  const entries = loadTheaters(nodePath.join(root, 'data/theaters'))
  const screens = entries.map(entry => entry.row)
  const dates = entries.flatMap(entry => entry.dates)
  let latest = ''
  for (const row of dates) if (row.最終確認日 > latest) latest = row.最終確認日
  assert.ok(latest, '最終確認日がありません')
  const [year, month, day] = latest.split('-').map(Number)
  const icons = groupIcons(saveIcon)
  const counts = new Map()
  const rows = entries.map(({ row, meta, stamps }) => {
    assert.ok(Object.hasOwn(icons, row.グループ), 'グループが未登録です ' + row.劇場)
    counts.set(row.上映方式, (counts.get(row.上映方式) ?? 0) + 1)
    return renderRow(row, meta, stamps, headers)
  })

  const values = {
    SITE_DESCRIPTION: escapeHtml(description),
    CODE_LICENSE: read('LICENSE').trim(),
    GROUP_ICON_DATA: inlineJson(icons).replaceAll('<', String.raw`\u003c`),
    SEAT_OFFICIAL_ICON: seatIcon,
    CINEFAVICON: asset('cinefav.png').toString('base64'),
    STILLDATA: asset('landscape.jpg').toString('base64'),
    EIGA_FAVICON: asset('eiga.ico').toString('base64'),
    FXHEAD: comparisonEffects.map(name => `<th>${escapeHtml(effectLabels.get(name) ?? name)}</th>`).join(''),
    ROWSHERE: rows.join('\n'),
    FORMAT_TOTALS: formats.keys().filter(name => counts.has(name))
      .map(name => `<div><dt>${name}</dt><dd>${counts.get(name)}</dd></div>`).toArray().join('\n'),
    VENUECOUNT: new Set(screens.map(row => row.劇場)).size,
    SCREENCOUNT: rows.length,
    LASTCHECKISO: latest,
    LASTCHECKDATE: `${year}年${month}月${day}日`,
  }
  return { values, rows, screens, dates }
}

/**
 * 置換対象を一度だけ展開し、劇場データ内の文字列を再解釈しない。
 * @param {string} template - 元のテンプレート
 * @param {Record<string, string | number>} values - 差し込む値
 * @returns {string} 展開済みのHTML
 */
export function renderTemplate (template, values) {
  return template.replace(new RegExp(Object.keys(values).join('|'), 'g'), key => values[key])
}

/**
 * 単体HTMLとCSVを生成する。
 * @param {string} [output] - 出力先ディレクトリ
 * @returns {string} 劇場数、スクリーン数と単体HTMLのパス
 */
export function build (output = nodePath.join(root, 'build')) {
  const { values, rows, screens, dates } = comparisonData()
  const template = read('src/template.html')
    .replace('SITE_CSS', () => read('src/style.css'))
    .replace('THEME_JS', () => read('src/theme.js'))
    .replace('APP_JS', () => read('src/app.js'))
  for (const key of Object.keys(values)) assert.ok(template.includes(key), `テンプレートに ${key} がありません`)
  const page = renderTemplate(template, values)
  const preview = standalonePage(page, name => readFileSync(nodePath.join(root, 'public', name)))
  mkdirSync(output, { recursive: true })
  writeFileSync(nodePath.join(output, 'screenx.html'), preview)
  writeFileSync(nodePath.join(output, 'screens.csv'), encodeCsv(screens, csvColumns))
  writeFileSync(nodePath.join(output, 'dates.csv'), encodeCsv(dates))
  return `${values.VENUECOUNT}館・${rows.length}スクリーン  ${nodePath.join(output, 'screenx.html')}`
}

if (import.meta.main) console.log(build())
