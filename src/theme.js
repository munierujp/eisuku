const scheme = globalThis.matchMedia('(prefers-color-scheme: dark)')
const themeState = { preference: 'auto' }
try { const saved = localStorage.getItem('screenx-theme'); if (['light', 'dark'].includes(saved))themeState.preference = saved } catch {}
/** 自動設定の場合は端末の配色を反映する。 */
function applyTheme () {
  const system = scheme.matches ? 'dark' : 'light'
  document.documentElement.dataset.theme = themeState.preference === 'auto' ? system : themeState.preference
}
applyTheme()
scheme.addEventListener('change', applyTheme)

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('theme')
  const toggle = document.getElementById('theme-toggle')
  const menu = document.getElementById('theme-menu')
  const items = Array.from(menu.querySelectorAll('button'))
  /** テーマ選択ボタンのアイコンと読み上げ用ラベルをそろえる。 */
  function sync () {
    const current = items.find(item => item.value === themeState.preference)
    for (const item of items)item.setAttribute('aria-checked', String(item === current))
    toggle.replaceChildren(current.querySelector('svg').cloneNode(true))
    toggle.title = '表示テーマを変更（現在は' + current.textContent + '）'
    toggle.setAttribute('aria-label', toggle.title)
  }
  /**
   * テーマメニューを開き、選択肢にフォーカスを移す。
   * @param {globalThis.HTMLElement} target - フォーカス先
   */
  function open (target) {
    menu.hidden = false
    toggle.setAttribute('aria-expanded', 'true')
    target.focus({ preventScroll: true })
  }
  /**
   * テーマメニューを閉じる。
   * @param {boolean} [shouldRestore] - 操作元にフォーカスを戻すか
   */
  function close (shouldRestore = false) {
    if (menu.hidden) return
    menu.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    if (shouldRestore)toggle.focus({ preventScroll: true })
  }
  toggle.addEventListener('click', () => menu.hidden ? open(items.find(item => item.value === themeState.preference)) : close(true))
  toggle.addEventListener('keydown', e => {
    if (!(e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      return
    }

    e.preventDefault()
    open(e.key === 'ArrowDown' ? items[0] : items.at(-1))
  })
  menu.addEventListener('keydown', e => {
    const i = items.indexOf(e.target)
    const next = { ArrowDown: (i + 1) % items.length, ArrowUp: (i + items.length - 1) % items.length, Home: 0, End: items.length - 1 }[e.key]
    if (next === undefined) {
      return
    }

    e.preventDefault(); items[next].focus()
  })
  for (const item of items) {
    item.addEventListener('click', () => {
      themeState.preference = item.value
      applyTheme()
      try { localStorage.setItem('screenx-theme', themeState.preference) } catch {}
      sync()
      close(true)
    })
  }
  root.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || menu.hidden) {
      return
    }

    e.preventDefault(); close(true)
  })
  root.addEventListener('focusout', e => { if (e.relatedTarget && !root.contains(e.relatedTarget))close() })
  document.addEventListener('click', e => { if (!root.contains(e.target))close() })
  sync()
})
