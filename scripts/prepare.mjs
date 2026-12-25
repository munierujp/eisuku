import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { comparisonData, renderTemplate } from '../build.mjs'
import { headers, unresolved } from '../src/theaters.mjs'

const generated = new URL('../generated/', import.meta.url)
const assets = new URL('../public/comparison/', import.meta.url)
const source = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8')
const write = (name, text) => writeFileSync(new URL(name, generated), text)
mkdirSync(generated, { recursive: true })
mkdirSync(assets, { recursive: true })
copyFileSync(new URL('../LICENSE', import.meta.url), new URL('LICENSE.txt', assets))

const template = source('template.html')
const pageSize = 24

// 画像は静的ファイルで配信し、一覧のHTMLやクライアントJSに重複して埋め込まない。
for (const name of ['landscape.jpg', 'cinefav.png', 'eiga.ico']) {
  copyFileSync(new URL('../assets/' + name, import.meta.url), new URL(name, assets))
}
const { values, rows, screens } = comparisonData(({ key, type, data }) => {
  const ext = { 'x-icon': 'ico', 'svg+xml': 'svg', jpeg: 'jpg', png: 'png' }[type]
  assert.ok(ext, type)
  const file = `${key}.${ext}`
  writeFileSync(new URL(file, assets), data)
  return '/comparison/' + file
})

/**
 * Vueで描画するヘッダーと、両版で共有する比較画面の境界を確認する。
 * @param {string} start - 先頭のマーカー
 * @param {string} end - 次の部分のマーカー
 * @returns {string} テンプレートの該当部分
 */
function section (start, end) {
  const from = template.indexOf(start)
  const to = template.indexOf(end, from)
  assert.ok(from !== -1 && to > from, start)
  return template.slice(from, to)
}

const footer = section('<footer class="site-footer"', '</html>')
const ratios = section('<details id="ratios">', '<div id="views"')
write('ratios.html', section('</summary>', '</details>')
  .replace('</summary>', '')
  .replace('<h3>アスペクト比を図で比較</h3>', '')
  .replace('data:image/jpeg;base64,STILLDATA', '/comparison/landscape.jpg'))
const dialogs = section('<dialog id="guide"', '<dialog id="glossary"')
write('site.html', renderTemplate(dialogs + footer, values)
  .replace('data:image/png;base64,CINEFAVICON', '/comparison/cinefav.png'))

const content = section('<svg id="groupInkFilters"', '<header>') +
  section('<main id="content"', '<script>\nAPP_JS').replace(ratios, '').replace(dialogs, '')
const requestFields = headers.slice(headers.indexOf('正面スクリーン比率'), headers.indexOf('音響') + 1)
const hasRequests = screens.some(row => requestFields.some(field => unresolved.has(row[field])))
const html = renderTemplate(content
  .replace('aria-labelledby="requestTitle" hidden', () => hasRequests
    ? 'aria-labelledby="requestTitle"'
    : 'aria-labelledby="requestTitle" hidden')
  .replace('id="grid"', () => `id="grid" data-page-size="${pageSize}"`), {
  ...values,
  ROWSHERE: rows.slice(0, pageSize).join('\n'),
})
// template内の行は全件検索に使い、選択された行だけ実際の表に移す。
write('comparison.html', html +
  `<template id="deferred-rows"><table><tbody>${rows.slice(pageSize).join('\n')}</tbody></table></template>`)
write('counts.json', JSON.stringify({ theaters: values.VENUECOUNT, screens: values.SCREENCOUNT }))
write('comparison.css', source('style.css').replace('data:image/x-icon;base64,EIGA_FAVICON', '/comparison/eiga.ico'))
// 単体版の初期化処理を境に、比較図と一覧を別々のページから呼び出す。
const app = source('app.js')
const [helpers, list] = app.split('\nmountRatios()\nmountSiteDialogs()\n', 2)
assert.ok(helpers && list)
write('shared.mjs', helpers + 'export { addRatioOptions, enableBackdropClose, mountRatios, mountSiteDialogs, ratioBox, ratioPercent, unusedArea }\n')
write('comparison.mjs', `import { addRatioOptions, enableBackdropClose, ratioBox, ratioPercent, unusedArea } from './shared.mjs'
export function mountComparison () {
${list}
return {
  dispose: () => lifetime.abort(),
  resume: () => applyLayout()
}
}
`)
