const get = selector => document.querySelector(selector)
const check = (condition, message) => {
  if (!condition) throw new Error(message)
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    const layout = value => get(`#layoutSwitch [data-layout="${value}"]`).click()
    const query = get('#q')
    get('#themeToggle').click()
    check(!get('#themeMenu').hidden, 'テーマメニューを開く')
    get('#themeMenu button[value="dark"]').click()
    check(document.documentElement.dataset.theme === 'dark' && get('#themeMenu').hidden, 'ダークテーマ')
    get('#themeToggle').click()
    get('#themeMenu button[value="light"]').click()
    check(document.documentElement.dataset.theme === 'light' && get('#themeMenu').hidden, 'ライトテーマ')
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
    get('#filmRatio').value = '1.85'
    get('#filmRatio').dispatchEvent(new Event('change'))
    check(compare.value === '1.85', '比率比較から一覧へ反映')
    layout('table')
    get('button[data-view="sx"]').click()
    query.value = 'USシネマつくば'
    query.dispatchEvent(new Event('input', { bubbles: true }))
    const rows = document.querySelectorAll('tbody tr:not([hidden])')
    check(rows.length === 1 && rows[0].textContent.includes('ADMIX'), 'ScreenXでの劇場検索')
    rows[0].cells[6].querySelector('.proof').click()
    check(get('#proofBox').open && get('#proofLinks a') && get('#proofDate time'), '出典と日付')
    get('#proofClose').click()
    rows[0].cells[5].querySelector('.proof').click()
    get('#proofReport').click()
    check(get('#reportBox').open && get('#reportStatus').textContent.includes('座席数'), '開き直した項目への情報提供')
    get('#reportClose').click()
    get('#proofClose').click()
    layout('cards')
    check(document.querySelectorAll('#cards article').length === 1 && get('#cards').textContent.includes('ADMIX'), 'カードへの切り替え')
    check(get('#cards .compat').textContent.trim(), 'カードに作品との相性を表示')
    get('#helpButton').click()
    check(get('#guide').open && get('#guide').textContent.includes('最終確認日'), 'ヘルプの本文')
    check(get('#guide').scrollWidth === get('#guide').clientWidth, 'ヘルプの横幅')
    get('#guide form button').click()
    check(!get('#guide').open && query.value === 'USシネマつくば', '検索条件の維持')
    document.title = 'PASS'
  } catch (error) {
    document.title = 'FAIL ' + error.message
  }
})
