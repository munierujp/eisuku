const get = selector => document.querySelector(selector)
const check = (condition, message) => {
  if (!condition) throw new Error(message)
}

const effectNames = dialog => Array.from(document.querySelectorAll(dialog + ' .effect-names:not([hidden]) dd'), el => el.textContent).join('・')
const checkEffectNames = columns => {
  const row = get('tbody tr:not([hidden])')
  for (const [effect, expected] of [['水', 'ミスト・ウォーターブラスト'], ['足元への刺激', 'レッグティックラー・レッグティクラー'], ['熱風', '熱風・該当なし']]) {
    const index = columns.indexOf(effect)
    get('thead tr').cells[index].querySelector('.hint-key').click()
    check(effectNames('#glossary') === expected, effect + 'の説明に方式別の呼び名を表示')
    get('#glossary form button').click()
    row.cells[index].querySelector('.proof').click()
    check(effectNames('#proof-box') === expected, effect + 'の出典に方式別の呼び名を表示')
    get('#proof-close').click()
  }
  get('thead tr').cells[6].querySelector('.hint-key').click()
  check(!effectNames('#glossary'), '比率の説明に演出名を残さない')
  get('#glossary form button').click()
}

const checkProof = (row, columns) => {
  check(row.cells[columns.indexOf('備考')].textContent === '—', '個別項目の補足を備考に表示しない')
  row.cells[columns.indexOf('正面スクリーンサイズ')].querySelector('.proof').click()
  check(get('#proofContext').textContent.includes('16.0×8.6 m'), '画型別の寸法はサイズの補足に表示')
  check(!get('#proofContext').textContent.includes('車いす'), '異なる項目の説明を表示しない')
  get('#proof-close').click()
  row.cells[columns.indexOf('側面スクリーン方式')].querySelector('.proof').click()
  check(get('#proof-box .effect-names').hidden, '側面の出典に演出名を残さない')
  check(!get('#proof-shape').hidden && get('#shape-links a') && get('#shape-date time'), '側面の方式に形状の調査資料を補足')
  get('#proof-close').click()
  row.cells[6].querySelector('.proof').click()
  check(get('#proof-shape').hidden, '別の項目には側面の形状を表示しない')
  check(get('#proof-box').open && get('#proofLinks a') && get('#proof-date time'), '出典と日付')
  get('#proof-close').click()
}

const cellLeft = cell => cell.getBoundingClientRect().left

const checkFixedColumn = () => {
  const grid = get('#grid')
  const row = Array.from(get('tbody').rows).find(tr => tr.offsetWidth)
  const [venue, group] = row.cells
  const start = cellLeft(venue)
  const groupStart = cellLeft(group)
  grid.scrollLeft = 80
  check(grid.scrollLeft > 0 && cellLeft(venue) === start, '横スクロールしても劇場列を固定')
  check(cellLeft(group) < groupStart && cellLeft(group) === cellLeft(get('thead th:nth-child(2)')), 'グループ列は見出しと一緒にスクロール')
  grid.scrollLeft = 0
}

const checkReport = row => {
  get('#proof-report').click()
  const form = get('#report-correction')
  const entries = new FormData(form)
  check(get('#report-box').open && !form.hidden && entries.get('field') === '座席数', '座席数の訂正フォームを表示')
  check(entries.get('theater') === 'USシネマつくば' && entries.get('screen') === 'ADMIX' && entries.get('screening_format') === 'ScreenX', '劇場とスクリーンの引き継ぎ')
  check(entries.get('current') === row.cells[5].querySelector('.cell-value').textContent + '席', '訂正前の座席数')
  check(!form.checkValidity(), '訂正内容・確認方法・時期は必須')
  form.elements.correction.value = '100席 & 車いすスペース'
  form.elements.source.value = '劇場での現地確認'
  form.elements.checked_at.value = '2026年12月'
  form.requestSubmit()
  const url = new URL(get('#report-send').href)
  check(!get('#report-preview').hidden && url.origin + url.pathname === 'https://github.com/munierujp/sukuera/issues/new', '下書きからGitHubへ')
  check(url.searchParams.get('body') === get('#report-body').textContent && url.searchParams.get('body').includes('100席 & 車いすスペース'), '本文の引き継ぎ')
  check(url.searchParams.get('body').includes('### 上映方式\n\nScreenX'), '選んだ上映方式を本文に表示')
  check(!url.searchParams.has('format') && !url.searchParams.has('template'), 'プルダウンのURL指定を使わない')
  get('#report-edit').click()
  check(!form.hidden && form.elements.correction.value === '100席 & 車いすスペース', '編集に戻っても入力を保持')
  get('#report-close').click()
  get('#proof-close').click()
  get('#request-post').click()
  check(!form.elements.theater.value && !form.elements.correction.value, '別の報告に入力内容を残さない')
  check(get('#report-bug').elements.page.value === '単体HTML', '単体HTMLの不具合報告')
  get('#report-close').click()
}

const checkCounts = () => {
  const total = get('#count')
  const coverage = get('#guide #coverage')
  const screens = Array.from(coverage.querySelectorAll('dd'), el => Number(el.textContent))
  check(!get('header').textContent.includes(total.textContent), 'ヘッダーに掲載件数を表示しない')
  check(total.offsetWidth > 0 && coverage.querySelector('.coverage-summary').textContent.includes(total.textContent), '一覧の初期件数とヘルプの合計が一致')
  check(screens.reduce((sum, n) => sum + n, 0) === get('tbody').rows.length, '上映方式別の内訳が掲載スクリーン数と一致')
  check(coverage.querySelector('time[datetime]').textContent.includes('最終確認日'), '内訳に最終確認日を表示')
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    const layout = value => get(`#layout-switch [data-layout="${value}"]`).click()
    const query = get('#q')
    checkCounts()
    get('#theme-toggle').click()
    check(!get('#theme-menu').hidden, 'テーマメニューを開く')
    get('#theme-menu button[value="dark"]').click()
    check(document.documentElement.dataset.theme === 'dark' && get('#theme-menu').hidden, 'ダークテーマ')
    get('#theme-toggle').click()
    get('#theme-menu button[value="light"]').click()
    check(document.documentElement.dataset.theme === 'light' && get('#theme-menu').hidden, 'ライトテーマ')
    const fit = get('#fitResult')
    const fill = get('#fillResult')
    check(fit.textContent.includes('左右') && fit.textContent.includes('22.6%'), '左右の余白率')
    check(fill.textContent.includes('上下') && fill.textContent.includes('22.6%'), '上下のカット率')
    const screen = get('#screenRatio')
    screen.value = get('#filmRatio').value
    screen.dispatchEvent(new Event('change'))
    check([fit, fill].every(el => el.textContent.includes('余白・カットなし')), '同じ比率での比較')
    const compare = get('#compareFilm')
    compare.value = '2.39'
    compare.dispatchEvent(new Event('change'))
    check(get('#filmRatio').value === '2.39', '一覧から比率比較へ反映')
    compare.value = '2.08'
    compare.dispatchEvent(new Event('change'))
    const statsFor = ratio => Array.from(document.querySelectorAll('tbody .ratio-line')).find(line => line.textContent === ratio).closest('td').querySelector('.compat-item')
    const stats = statsFor('1.43:1')
    check(stats.querySelector('b').textContent === '31.3%', '黒帯率を小数第1位に丸める')
    check(stats.querySelector('.compat-value').textContent === '68.7%', '丸めた黒帯率と相性の合計は100%')
    get('#filmRatio').value = '1.85'
    get('#filmRatio').dispatchEvent(new Event('change'))
    check(compare.value === '1.85', '比率比較から一覧へ反映')
    layout('table')
    check(statsFor('シネスコ').querySelector('.compat-value').textContent === '77.4%', 'ビスタ作品とシネスコの相性')
    check(get('tbody .exact .compat-value').textContent === '100%', '比率が一致する場合の相性')
    const footerBottom = get('.site-footer').getBoundingClientRect().bottom + globalThis.scrollY
    const bottomPadding = Number(globalThis.getComputedStyle(document.body).paddingBottom.replace('px', ''))
    check(document.documentElement.scrollHeight <= Math.ceil(footerBottom + bottomPadding), 'フッターの下に余分なスクロール領域がない')
    const hasColumn = name => Array.from(get('thead tr').cells).some(cell =>
      cell.textContent.includes(name) && cell.getClientRects().length > 0)
    check(hasColumn('備考') && !hasColumn('熱風'), 'すべての基本列')
    check(get('thead th:first-child').textContent === '劇場', '先頭列は劇場')
    get('thead th:nth-child(2) .column-filter').click()
    check(get('#list').textContent.includes('USシネマ'), 'グループ名を選択肢に表示')
    check(!get('#list img'), 'グループの選択肢に画像を表示しない')
    get('#cancel').click()
    get('thead th:nth-child(7) .column-filter').click()
    const choices = Array.from(document.querySelectorAll('#list label'), label => label.textContent)
    check(choices.every((value, i) => !value.startsWith('未確認') || i === choices.length - 1), '未確認はフィルターの末尾')
    get('#cancel').click()
    get('button[data-view="fx"]').click()
    checkFixedColumn()
    const effects = '雨 嵐 煙 雪 水 熱風 フラッシュ 香り バブル 耳・首元への風 足元への刺激 背中への刺激'
    const columns = Array.from(get('thead tr').cells, cell => cell.textContent)
    check(columns.slice(columns.indexOf('雨'), columns.indexOf('音響')).join(' ') === effects, '4D演出の12列')
    check(Array.from(get('#fx-filters').children, item => item.textContent).join(' ') === effects, '4D演出のフィルター')
    check(hasColumn('熱風') && hasColumn('背中への刺激'), '4D演出の列')
    checkEffectNames(columns)
    const common = new Set(Array.from(document.querySelectorAll('#guide li b'), b => b.textContent))
    check(common.has('顔への風') && common.has('座面への刺激'), '共通演出の名称に刺激の種類を表示')
    check(document.querySelectorAll('thead .seat-term br').length === 3, '座席演出の見出しは2行で表示')
    layout('cards')
    const seatTerms = Array.from(get('#cards .effects-grid').querySelectorAll('.seat-term'), term => term.textContent)
    check(seatTerms.join(' ') === '耳・首元への風 足元への刺激 背中への刺激', 'カードでも部位と刺激の種類を表示')
    layout('table')
    get('button[data-view="imax"]').click()
    check(hasColumn('映像方式'), 'IMAXの映像方式')
    get('button[data-view="sx"]').click()
    check(hasColumn('側面スクリーン方式') && hasColumn('側面スクリーン角度') && !columns.includes('側面スクリーン形状'), '側面の比較項目は方式と角度のみ')
    query.value = 'USシネマつくば'
    query.dispatchEvent(new Event('input', { bubbles: true }))
    const rows = document.querySelectorAll('tbody tr:not([hidden])')
    check(rows.length === 1 && rows[0].textContent.includes('ADMIX'), 'ScreenXでの劇場検索')
    check(get('#count').textContent === '1館・1スクリーン', '劇場検索後の件数')
    const room = rows[0].cells[3].querySelector('.screen-link')
    check(room.querySelector('.room-name').textContent === 'ADMIX' && room.textContent === room.title, '施設案内の表示名と読み上げ用の説明')
    checkProof(rows[0], columns)
    rows[0].cells[5].querySelector('.proof').click()
    check(get('#proofContext').textContent.includes('車いす'), '車いすスペースは座席数の補足に表示')
    checkReport(rows[0])
    layout('cards')
    check(document.querySelectorAll('#cards article').length === 1 && get('#cards').textContent.includes('ADMIX'), 'カードへの切り替え')
    check(get('#cards').querySelectorAll('.card-side').length === 2, '側面のカード項目は2つ')
    check(!get('#field-filters').textContent.includes('側面スクリーン形状'), 'フィルターから形状を除外')
    check(get('#cards .compat-value').textContent.endsWith('%'), 'カードに作品との相性をパーセントで表示')
    check(!get('#cards details'), '備考がないカードには備考欄を表示しない')
    get('#cards .proof[aria-label*="正面スクリーンサイズ"]').click()
    check(get('#proofContext').textContent.includes('16.0×8.6 m'), 'カードからも寸法の補足を表示')
    get('#proof-close').click()
    get('#help-button').click()
    check(get('#guide').open && get('#guide').textContent.includes('最終確認日'), 'ヘルプの本文')
    check(get('#guide').scrollWidth === get('#guide').clientWidth, 'ヘルプの横幅')
    get('#guide form button').click()
    check(!get('#guide').open && query.value === 'USシネマつくば', '検索条件の維持')
    document.title = 'PASS'
  } catch (error) {
    document.title = 'FAIL ' + error.message
  }
})
