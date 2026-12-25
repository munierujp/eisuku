import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { host } from './data.mjs'

const PUBLIC_BASE = 'https://eisuku.munieru.app/'
const description = '全国のScreenX・4DX・ULTRA 4DX・MX4D・Dolby Cinema・Dolby Vision+Atmos・IMAXを、スクリーンの比率やサイズ、座席数、音響、演出で比較できます。'
const alt = 'えいすく 〜映画館のスクリーン比べてみた〜。赤い客席が並ぶ映画館の正面スクリーンに、夕暮れの湖と山並みが映る。'
const mapIcon = readFileSync(new URL('map.svg', import.meta.url), 'utf8').trim()
export const seatIcon = readFileSync(new URL('seat.svg', import.meta.url), 'utf8').trim()

// 値はテンプレートの上映方式別 CSS クラスに対応する。
export const formats = new Map([
  ['ScreenX', 0], ['4DX', 1], ['ULTRA 4DX', 2], ['MX4D', 6],
  ['Dolby Cinema', 3], ['Dolby Vision+Atmos', 4], ['IMAX', 5],
])

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' }

/**
 * HTMLの本文と引用符付きの属性値に使う特殊文字をエスケープする。
 * @param {string} text - 表示する文字列
 * @returns {string} エスケープ済みの文字列
 */
export function escapeHtml (text) {
  return text.replaceAll(/[&<>"']/g, c => entities[c])
}

/**
 * 文字列の中身を保ち、JSONの区切りにだけ空白を入れる。
 * @param {unknown} value - JSONに変換できる値
 * @returns {string} HTML用のエスケープ前のJSON
 */
export function inlineJson (value) {
  return JSON.stringify(value).replaceAll(/"(?:[^"\\]|\\.)*"|[:,]/g, token =>
    token.length === 1 ? token + ' ' : token)
}

function theaterLinks (row, schedule) {
  const name = escapeHtml(row.劇場)
  const official = `<a class="theater" href="${escapeHtml(row.公式サイト)}" target="_blank" rel="noopener noreferrer">${name}</a>`
  const query = new URLSearchParams({ api: '1', query: row.都道府県 + ' ' + row.劇場 })
  const label = name + 'をGoogle マップで開く（別タブ）'
  const location = `<a href="https://www.google.com/maps/search/?${escapeHtml(query.toString())}" target="_blank" rel="noopener noreferrer" class="mapLink" title="${label}" aria-label="${label}">${mapIcon}</a>`
  const movieLabel = name + 'の上映スケジュールを映画.comで開く（別タブ）'
  const movie = `<a href="${escapeHtml(schedule)}" target="_blank" rel="noopener noreferrer" class="eigaLink" title="${movieLabel}" aria-label="${movieLabel}"><span class="eigaMark" aria-hidden="true"></span></a>`
  return `<span class="venueLinks">${official}<span class="venueActions">${location}${movie}</span></span>`
}

function screenLink (row, facility) {
  const site = host(row.公式サイト)
  assert.equal(host(facility), site, `施設案内のドメインを確認してください ${facility}`)
  const room = escapeHtml(row.スクリーン)
  const name = `${escapeHtml(row.劇場)}（${room}）`
  function link (cls, url, label, content) {
    return `<a class="${cls}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${label}" aria-label="${label}">${content}</a>`
  }
  let result = link('screenLink', facility, name + 'の公式施設案内を別タブで開く', room)
  const seat = row.座席表URL
  if (seat) {
    const allowed = new Set([site])
    if (site === 'www.aeoncinema.com') allowed.add('theater.aeoncinema.com')
    assert.ok(allowed.has(host(seat)) && row.座席表出典 === '劇場公式', `公式座席表を確認してください ${seat}`)
    result += link('seatmap', seat, name + 'の座席表を開く（劇場公式・別タブ）', seatIcon)
  }
  return `<span class="roomLinks">${result}</span>`
}

/**
 * 施設や出典へのリンクを検証し、スクリーン1件の行を作る。
 * @param {Record<string, string>} row - 表示する値
 * @param {object} meta - 参照先と出典
 * @param {object} stamps - 各セルの日付情報
 * @param {string[]} headers - 列の順序
 * @returns {string} 一覧の行のHTML
 */
export function renderRow (row, meta, stamps, headers) {
  const key = row.劇場 + ' ' + row.スクリーン
  assert.ok(/^[1-9]\d*$/.test(row.座席数), `座席数が不正です ${key}`)
  assert.equal(host(meta.eiga), 'eiga.com', key)
  assert.ok(formats.has(row.上映方式), `未登録の上映方式です ${key}`)
  for (const [, url] of meta.refs) host(url)
  const attrs = { refs: meta.refs, dates: JSON.stringify(stamps) }
  for (const name of ['common', 'citations', 'conflicts', 'descriptions', 'schedule', 'cinefav']) {
    if (!Object.hasOwn(meta, name)) continue
    if (name === 'schedule' || name === 'cinefav') host(meta[name])
    attrs[name] = meta[name]
  }
  const data = Object.entries(attrs).map(([name, value]) => {
    const text = typeof value === 'string' ? value : inlineJson(value)
    return `data-${name}="${escapeHtml(text)}"`
  }).join(' ')
  const values = headers.map(column => escapeHtml(row[column]))
  values[1] = theaterLinks(row, meta.eiga)
  values[3] = screenLink(row, meta.facility)
  values[4] = `<strong class="f${formats.get(row.上映方式)}">${values[4]}</strong>`
  const cells = values.map(value => {
    const start = ['-', '—', '未確認'].includes(value) ? '<td class="na">' : '<td>'
    return start + value + '</td>'
  })
  return `<tr ${data}>${cells.join('')}</tr>`
}

const icons = [
  ['icon', 'image/x-icon', '16x16 32x32 48x48', 'favicon.ico'],
  ['icon', 'image/png', '32x32', 'icon-32.png'],
  ['icon', 'image/svg+xml', 'any', 'favicon.svg'],
  ['apple-touch-icon', 'image/png', '180x180', 'apple-touch-icon.png'],
]

/**
 * 公開用と単体表示用で画像の参照方法を切り替える。
 * @param {string} page - データを埋め込んだHTML
 * @param {(name: string) => Buffer} asset - 素材を読み込む関数
 * @returns {object} 公開用ファイル一式と単体表示用のHTML
 */
export function publishFiles (page, asset) {
  const title = /<title>(.*?)<\/title>/.exec(page)[1]
  const marker = '<!--SITE_METADATA-->'
  assert.equal(page.split(marker).length, 2)
  assert.ok(PUBLIC_BASE.endsWith('/') && host(PUBLIC_BASE))
  const image = 'eisuku-ogp.png'
  const pic = asset('site/' + image)
  assert.equal(pic.readUInt32BE(16), 1200)
  assert.equal(pic.readUInt32BE(20), 630)
  const share = PUBLIC_BASE + image
  const tags = {
    'og:type': 'website',
    'og:locale': 'ja_JP',
    'og:site_name': 'えいすく',
    'og:title': title,
    'og:description': description,
    'og:url': PUBLIC_BASE,
    'og:image': share,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': alt,
    description,
    'twitter:card': 'summary_large_image',
    'twitter:description': description,
    'twitter:image': share,
    'twitter:image:alt': alt,
    'twitter:title': title,
  }
  function render (offline) {
    const head = Object.entries(tags).map(([key, value]) => {
      const attr = key.startsWith('og:') ? 'property' : 'name'
      return `<meta ${attr}="${key}" content="${escapeHtml(value)}">`
    })
    for (const [rel, mime, sizes, name] of icons) {
      const href = offline ? `data:${mime};base64,${asset('site/' + name).toString('base64')}` : name
      head.push(`<link rel="${rel}" type="${mime}" sizes="${sizes}" href="${href}">`)
    }
    const result = page.replace(marker, () => head.join('\n'))
    for (const domain of ['www.tripadvisor.jp', 'map.yahoo.co.jp', 'press.moviewalker.jp']) {
      assert.ok(!result.includes(domain), domain)
    }
    assert.doesNotMatch(result, /\b(?:fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket)|(?:src|poster|data-src)="https?:\/\/|<link[^>]*rel="(?:preconnect|prefetch|prerender)/i)
    return Buffer.from(result)
  }
  const files = new Map([['index.html', render(false)], [image, pic]])
  for (const icon of icons) {
    const name = icon[3]
    files.set(name, asset('site/' + name))
  }
  return { files, preview: render(true) }
}
