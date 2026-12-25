const el = id => document.getElementById(id)
// Each wing pivots around its shared edge with the front screen.
const screenPanel = (cls, start, width, content) =>
    `<svg class="${cls}" viewBox="${start} 0 ${width} 200" preserveAspectRatio="none">${content}</svg>`
const ratioBox = (a, b, color) => '<rect x="' + (14 - a / 2) + '" y="' + (11 - b / 2) + '" width="' + a + '" height="' + b + '" rx=".8" fill="' + color + '"/>'
/**
 * 正面の比率差から余白率またはカット率を計算する。
 * @param {number} screen - 正面スクリーンの比率
 * @param {number} film - 作品の比率
 * @returns {number} 面積に占める割合
 */
function unusedArea (screen, film) { return 1 - Math.min(film / screen, screen / film) }
/**
 * 割合を小数第1位までのパーセントで表示する。
 * @param {number} x - 0から1までの割合
 * @returns {string} 末尾のゼロを省いた表示
 */
function ratioPercent (x) { return (x * 100).toFixed(1).replace(/\.0$/, '') + '%' }

/**
 * 図と一覧で同じ比率を選べるようにする。
 * @param {globalThis.HTMLSelectElement} select - 比率の選択欄
 */
function addRatioOptions (select) {
  const ratios = [[4 / 3, '4:3'], [1.43, '1.43:1\u{3000}IMAX GT'], [1.66, '1.66:1'], [16 / 9, '16:9'], [1.85, '1.85:1\u{3000}ビスタ（FLAT）'], [1.9, '1.90:1\u{3000}IMAX'], [2, '2:1'], [2.08, '2.08:1'], [2.1, '2.10:1'], [2.12, '2.12:1'], [2.13, '2.13:1'], [2.2, '2.20:1'], [2.35, '2.35:1'], [2.39, '2.39:1\u{3000}シネスコ'], [2.4, '2.40:1'], [2.59, '2.59:1']]
  for (const [v, name] of ratios)select.add(new globalThis.Option(name, v))
}

/**
 * 正面と側面の比較図を初期化する。
 * @param {string} [initialFilm] - 作品の比率
 * @param {string} [initialScreen] - スクリーンの比率
 * @returns {{film: globalThis.HTMLSelectElement, screen: globalThis.HTMLSelectElement}} 比率の選択欄
 */
function mountRatios (initialFilm = '1.85', initialScreen = '2.39') {
  const film = el('filmRatio'); const screen = el('screenRatio')
  addRatioOptions(film)
  addRatioOptions(screen)
  film.value = initialFilm; screen.value = initialScreen
  const original = el('sx-original')
  /** 作品と正面スクリーンの選択に合わせて比較図を描き直す。 */
  function draw () {
    const f = Number(film.value); const s = Number(screen.value)
    const pct = ratioPercent
    /**
     * 比較図の枠の寸法を親要素に対する割合で指定する。
     * @param {string} id - 要素のID
     * @param {number} w - 幅の割合
     * @param {number} h - 高さの割合
     */
    function box (id, w, h) {
      const style = el(id).style
      style.width = w * 100 + '%'; style.height = h * 100 + '%'
    }
    box('originalFilm', Math.min(1, f / 2), Math.min(1, 2 / f))
    // Keep the screen at the same scale in both projections, including overscan.
    const h = Math.min(1, 2 / Math.max(f, s), f / s); const w = h * s / 2
    box('fit-screen', w, h); box('fitFilm', Math.min(1, f / s), Math.min(1, s / f))
    box('crop-film', w * Math.max(1, f / s), h * Math.max(1, s / f))
    box('crop-screen', Math.min(1, s / f), Math.min(1, f / s))
    const fw = 100 * f; const cw = Math.min(fw, 100 * s); const ch = Math.min(100, 100 * f / s)
    const mask = `<path class="cutMask" fill="url(#cutStripes)" fill-rule="evenodd" d="M${-fw} 0H${fw}V200H${-fw}Z M${-cw} ${100 - ch}H${cw}V${100 + ch}H${-cw}Z"/>`
    const still = (marked) => `<svg class="still" viewBox="${-fw} 0 ${2 * fw} 200"><use href="#sxLandscape"/>${marked && f !== s ? mask : ''}</svg>`
    el('originalFilm').innerHTML = el('fitFilm').innerHTML = still(false)
    el('crop-film').querySelector('svg')?.remove()
    el('crop-film').insertAdjacentHTML('afterbegin', still(true))
    original.style.aspectRatio = f
    original.innerHTML = still(false)

    const difference = unusedArea(s, f); const half = pct(difference / 2)
    const metric = (label, value) => `<div><dt>${label}</dt><dd class="${value === 0 ? 'zero' : ''}">${pct(value)}</dd></div>`
    for (const mode of ['Fit', 'Fill']) {
      const isFill = mode === 'Fill'; const root = el('sx' + mode)
      const cropAxis = f < s ? '上下' : '左右'
      const barAxis = f < s ? '左右' : '上下'
      let detail = '余白・カットなし'
      if (f !== s) {
        detail = isFill ? cropAxis + 'を各 ' + half + ' カット' : barAxis + 'に各 ' + half + ' の余白'
      }
      const result = `<dl>${metric('余白率', isFill ? 0 : difference)}${metric('カット率', isFill ? difference : 0)}</dl><div>${detail}</div>`
      el(isFill ? 'fillResult' : 'fitResult').innerHTML = result
      el('sx' + mode + 'Text').innerHTML = result
      const zoom = isFill ? Math.max(1, s / f) : Math.min(1, s / f)
      const edge = 100 * s; const band = edge * 0.8
      const x = Math.min(edge, 100 * f * zoom); const y = Math.min(100, 100 * zoom)
      const art = (scale = zoom) => '<use href="#sxLandscape" transform="translate(' + 0 + ' ' + (100 - 100 * scale) + ') scale(' + scale + ')"/>'
      const sideZoom = Math.max(1, zoom); const sideWidth = (300 - fw) * sideZoom
      const clip = 'sxClip' + mode
      const height = Math.max(300, 200 * s / f)
      const mx = fw * zoom; const my = 100 * zoom
      const spill = isFill && f !== s
        ? `<defs><clipPath id="spill">
    <path clip-rule="evenodd" d="M${-mx} ${100 - my}H${mx}V${100 + my}H${-mx}Z M${-edge} 0H${edge}V200H${-edge}Z"/>
    </clipPath></defs><g clip-path="url(#spill)"><rect x="${-mx}" y="${100 - my}" width="${2 * mx}" height="${2 * my}" fill="#10121a"/><g opacity=".47">${art()}</g></g>`
        : ''
      const front = `<defs><clipPath id="${clip}"><rect x="${-x}" y="${100 - y}" width="${2 * x}" height="${2 * y}"/></clipPath></defs>
    <g clip-path="url(#${clip})">${art()}</g>${spill}`
      root.innerHTML = `<div class="sx-scene" style="aspect-ratio:${2 * (edge + band)} / ${height};--panel-height:${20000 / height}%">
    ${screenPanel('wing left', -300 * sideZoom, sideWidth, art(sideZoom))}
    ${screenPanel('front', -edge, 2 * edge, front)}
    ${screenPanel('wing right', fw * sideZoom, sideWidth, art(sideZoom))}
    </div><div class="sx-labels"><span>左側面</span><span>正面スクリーン</span><span>右側面</span></div>`
    }
  }
  film.addEventListener('change', draw)
  screen.addEventListener('change', draw)
  draw()
  return { film, screen }
}

/**
 * closedby に未対応のブラウザーでも背景クリックで閉じる。
 * @param {globalThis.HTMLDialogElement} dialog - 対象のダイアログ
 */
function enableBackdropClose (dialog) {
  if ('closedBy' in dialog) return
  dialog.addEventListener('click', e => {
    const b = dialog.getBoundingClientRect()
    if (e.target === dialog && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom))dialog.close()
  })
}

/** 各ページで共通のヘルプと内訳を開く。 */
function mountSiteDialogs () {
  for (const id of ['coverage-button', 'help-button']) {
    const button = el(id)
    const dialog = el(button.getAttribute('aria-controls'))
    enableBackdropClose(dialog)
    button.addEventListener('click', () => {
      dialog.showModal()
      dialog.scrollTop = 0
    })
  }
}

mountRatios()
mountSiteDialogs()

const $ = id => document.getElementById(id); const panel = $('panel'); const find = $('find'); const q = $('q')
const norm = x => x.normalize('NFKC').replaceAll('✅', 'あり').replaceAll('❌', 'なし').toLowerCase().trim()
const viewGrid = $('grid')
const lifetime = new AbortController()
const headers = Array.from(document.querySelector('thead tr').cells, th => th.textContent)
const venueIndex = headers.indexOf('劇場'); const prefIndex = headers.indexOf('都道府県')
const formatIndex = headers.indexOf('上映方式')
const formatBadges = new Map()
const groupIndex = headers.indexOf('グループ')
const notesIndex = headers.indexOf('備考')
const audioIndex = headers.indexOf('音響'); const videoIndex = headers.indexOf('映像方式')
const firstEffect = headers.indexOf('雨'); const firstSeat = headers.indexOf('顔への噴射')
const isEffect = i => i >= firstEffect && i < audioIndex
const effectColumns = headers.slice(firstEffect, audioIndex).map((name, k) => [firstEffect + k, name])
const fields = [groupIndex, venueIndex, prefIndex, 4, 6, 8, 9, 10, audioIndex, videoIndex].map(i => [i, headers[i]]).concat(effectColumns)
const is4D = format => ['4DX', 'ULTRA 4DX', 'MX4D'].includes(format)
const mxNames = { 風: 'ウインド', 煙: 'フォグ', ミスト: 'ウォーターブラスト', フラッシュ: 'ストロボ', 香り: 'セント', 顔への噴射: 'エアーブラスト', 座面: 'シートポッパー', 振動: 'ランブラー', 耳・首元: 'ネックティクラー', 足元: 'レッグティクラー', 背中: 'バックポーカー' }
// Keep format exclusions distinct from venue records, even though both filter as なし.
const isExcludedByFormat = (format, i) => format === 'MX4D' && isEffect(i) && !Object.hasOwn(mxNames, headers[i])
const isSeatEffect = i => i >= firstSeat && i < audioIndex
const seatEffects = {
  顔への噴射: ['顔に向けて空気を吹き付けます。場内のファンによる「風」とは別の演出です。', 'フェイスエアーなどで顔に風を送ります。', 'エアーブラストで顔に突風を送ります。'],
  座面: ['座面からお尻に直接伝わる刺激です。座席全体の上下動は含めません。', 'ボトムシェイカーやボトムティックラーで座面に振動や刺激を伝えます。', 'シートポッパーで下から突き上げる感覚を出します。'],
  振動: ['車の走行や地響きなどを座席の細かな揺れで表します。座面や背中の装置が振動を兼ねる場合があります。', 'シェイカーなどが座席を振動させます。', 'ランブラーで地響きを再現します。'],
  耳・首元: ['頭の横や首の近くに空気を送ります。熱を伴う演出は「熱風」で比較できます。', 'サイドエアー（エアーショット）が頬や耳元をかすめます。', 'ネックティクラーが首元に風を当てます。'],
  足元: ['脚の周りで何かが動いたり、触れたりする感覚です。', 'レッグティックラーが足元に刺激を与えます。', 'レッグティクラーが脚に何かが触れる感覚を作ります。'],
  背中: ['背もたれから背中に直接伝わる刺激です。', 'バックシェイカーによる振動や、バックティックラーなどによる打撃を含みます。', 'バックポーカーが背中をつつきます。']
}
const glossary = $('glossary'); const tip = $('brief-tip')
/**
 * 幅をそろえてスクリーンの形を描く。
 * @param {number} ratio - スクリーンの比率
 * @returns {string} 輪郭を表すSVGパス
 */
function screenDiagram (ratio) {
  const width = 82; const height = width / ratio
  return 'M15 ' + (33 - height / 2) + 'h' + width + 'v' + height + 'H15Z'
}
const definitions = {
  6: ['正面スクリーンの幅と高さの比率です。IMAXは設備が対応する最大上映比率を示します。長方形は横幅をそろえて形を比較したもので、実際の大きさは「正面スクリーンサイズ」で確認できます。', [
    ['ビスタ（FLAT）', '約1.85:1。シネスコより縦方向に余裕があります。', screenDiagram(1.85)],
    ['シネスコ', '約2.39:1。ビスタより横長です。', screenDiagram(2.39)],
    ['その他の比率', '数値は高さを1としたときの幅です。'],
    ['1.43:1', 'IMAXレーザー／GTテクノロジーで上映できる最大の画角です。対応作品では1.90:1より上下に映像が広がります。', screenDiagram(1.43)],
    ['1.90:1', 'IMAXレーザーとIMAXデジタルシアターで上映できる最大の画角です。GTでも上映できます。', screenDiagram(1.9)]
  ], '「作品との相性」を選ぶと、作品全体を映した場合の映像を青、黒帯を黒で示します。'],
  7: ['正面のスクリーンを幅 × 高さの順にメートルで表示しています。左右の投影面は含みません。', [
    ['幅 × 高さ', '例えば 16.0×8.6 は幅16.0 m、高さ8.6 mです。作品によって実際に映像が出る範囲は変わります。']
  ]],
  8: ['側面の素材と投影機による、えいすく独自の分類です。', [
    ['旧型', '左右の壁面に映像を投影する従来の方式です。'],
    ['新型', '左右にも正面と同様のスクリーン素材を使い、側面用の投影機も改良した方式です。'],
    ['未確認', '仕様が公表されていないか、資料によって判定が分かれています。']
  ], '導入年だけでは判定できません。側面の形状や設置角度は別の項目で比較できます。'],
  9: ['片側の投影面を真横から見た図です。左が正面スクリーン側、右が客席後方です。', [
    ['長方形', '後方までほぼ同じ高さが続きます。', 'M10 12H102V54H10Z'],
    ['台形', '後方ほど高さが小さくなり、後端にも高さが残ります。下辺が途中から上がる形も含みます。', 'M10 12H102V29L41 54H10Z'],
    ['三角形', '後方に向かって細くなり、上下の辺がほぼ一点で合わさります。', 'M10 12H102L10 54Z'],
    ['下辺に傾斜', '下辺の傾きは分かりますが、後端まで確認できず、台形か三角形かを絞れません。破線は形状が未確認の部分です。', 'M67 35L22 54H10V12H67']
  ], '場内写真や取材記事をもとにした概形です。扉などによる局所的な欠けは分類に含めません。'],
  10: ['劇場を上から見た図です。上が正面スクリーン、下が客席後方です。左右の投影面の間隔を比べます。', [
    ['平行', '正面から後ろまで、左右の間隔がほぼ一定です。', 'M24 55V11H88V55'],
    ['外開き', '客席後方に向かって、左右の間隔が広がります。', 'M10 55L30 11H82L102 55'],
    ['内開き', '客席後方に向かって、左右の間隔が狭まります。', 'M30 55L10 11H102L82 55']
  ], '公式座席図のスクリーン線や鑑賞記から読み取った配置の目安です。「270度」は視界の広がりを示す表現で、設置角度の実測値ではありません。'],
  [videoIndex]: ['IMAXとDolbyの映像方式を示します。', [
    ['IMAXレーザー／GTテクノロジー', '2台の4Kレーザー映写機を使い、最大1.43:1に対応します。'],
    ['IMAXレーザー', '4Kレーザー映写機を使い、最大1.90:1に対応します。CoLaとXTをまとめています。'],
    ['IMAXデジタルシアター', '2Kのデジタル映写機を使い、最大1.90:1に対応します。'],
    ['Dolby Vision', '明るい部分と暗い部分の差や、豊かな色彩を表現する映像技術です。']]],
  [audioIndex]: ['各スクリーンに導入されている音響設備や対応方式です。作品・上映回によって、実際に使われる方式は変わります。', [
    ['5.1ch・7.1ch', '数字は音声のチャンネル構成です。「.1」は低音効果用です。6chは資料の表記をそのまま掲載しています。'],
    ['Dolby Atmos', '音の位置や移動を、頭上を含む立体的な空間で表現します。'],
    ['SAION・HDCS', '劇場独自の音響システム名です。'],
    ['SR・SRD・SRD-EX・DTS', '施設資料に記載された音声方式です。現在の上映チャンネル数はこの表記だけでは分かりません。']
  ]]
}
const effects = {
  ...Object.fromEntries(Object.entries(seatEffects).map(([name, lines]) => [name, lines[0]])),
  雨: '上から水滴が降り、雨に打たれる感覚を再現します。',
  嵐: '強い風と水を組み合わせて、暴風雨を表現します。',
  風: '送風機で風を起こし、移動の速さや風の強さを伝えます。',
  煙: 'スクリーン付近などに煙を出し、霧や爆発を表現します。',
  雪: '雪のような粒が客席に舞い降ります。',
  ミスト: '顔や体に細かな水しぶきがかかります。',
  熱風: '温かい風で炎や爆発の熱を表現します。',
  フラッシュ: '強い光を瞬間的に点滅させ、雷や閃光を表現します。',
  香り: '場面に合わせて香りを放ちます。',
  泡: '客席にシャボン玉を飛ばします。'
}
const meanings = { あり: '対応', なし: '非対応', 未確認: 'この館での対応は未確認です。', 休止情報: '休止の報告があり、再開を確認できていません。', 共通: '方式または系列の案内に掲載されていますが、館別の対応は未確認です。' }
for (let i = firstEffect; i < audioIndex; i++) {
  const name = headers[i]; const seat = seatEffects[name]
  const comparison = seat ? [['4DX・ULTRA 4DX', seat[1]], ['MX4D', seat[2]]] : []
  definitions[i] = [effects[name], [...comparison, ['✅ あり ／ ❌ なし', '❌ には上映方式自体が対応していない場合も含みます。'], ['共通', meanings['共通']], ['休止情報', meanings['休止情報']], ['未確認', meanings['未確認']]], '演出の有無や強さは作品や設備の稼働状況によって異なります。']
}
/**
 * 列の用語説明を開くボタンを作る。
 * @param {number} i - 列番号
 * @returns {globalThis.HTMLButtonElement} 説明ボタン
 */
function hintKey (i) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hint-key'
  b.setAttribute('aria-label', headers[i] + 'の説明'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-controls', 'glossary')
  b.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="8.3"/><path d="M7.4 7.7a2.63 2.63 0 1 1 4.1 2.25C10.4 10.7 10 11 10 12"/><circle cx="10" cy="14.65" r=".65" fill="currentColor"/></svg>'
  b.addEventListener('click', () => openDefinition(i)); return b
}
/**
 * 側面の形状や角度を表す図を作る。
 * @param {number} i - 列番号
 * @param {string} name - 表示名
 * @param {string} d - SVGのパス
 * @param {boolean} [isCompact] - 小さな図を使うか
 * @returns {string} SVGのマークアップ
 */
function diagramSvg (i, name, d, isCompact = false) {
  const isPlan = i === 10
  const normalStroke = isPlan ? 3.2 : 2
  const compactStroke = isPlan ? 5 : 3
  const stroke = isCompact ? compactStroke : normalStroke
  let extra = ''
  if (isPlan)extra = '<path d="M56 49V26m-8 8 8-8 8 8" stroke-width="' + (isCompact ? 3.6 : 2) + '" fill="none"/>'
  if (name === '下辺に傾斜')extra = '<path d="M68 12H102M68 35L102 21" fill="none" stroke-dasharray="5 6"/>'
  return '<svg viewBox="0 0 112 66" aria-hidden="true" stroke="currentColor" stroke-width="' + stroke + '" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '" fill="currentColor" fill-opacity="' + (isPlan ? 0 : 0.2) + '"/>' + extra + '</svg>'
}
/**
 * 列に対応する用語の一覧と図を表示する。
 * @param {number} i - 列番号
 */
function openDefinition (i) {
  hideTip(); closePanel(false)
  const [lead, items, foot] = definitions[i]
  $('glossTitle').textContent = (isEffect(i) ? '4D演出\u{3000}' : '') + headers[i]
  const html = items.map(([name, desc, d]) => {
    const diagram = d ? diagramSvg(i, name, d) : ''
    return '<div class="def' + (d ? ' illustrated' : '') + '"><dt>' + diagram + '<span>' + name + '</span></dt><dd>' + desc + '</dd></div>'
  }).join('')
  $('explain').innerHTML = '<p>' + lead + '</p><dl>' + html + '</dl>' + (foot ? '<p class="foot">' + foot + '</p>' : '')
  glossary.showModal(); glossary.scrollTop = 0
}
enableBackdropClose(glossary)
/**
 * セルの値に対応する短い説明を選ぶ。
 * @param {number} i - 列番号
 * @param {string} v - 候補の値
 * @returns {string} 読み上げとヒントに使う説明
 */
function brief (i, v) {
  if (isEffect(i)) return headers[i] + '\u{3000}' + (['あり', 'なし'].includes(v) ? meanings[v] + '。' : meanings[v] || v) + ' ' + effects[headers[i]]
  if (v === '未確認') return headers[i] + 'は未確認です。吹き出しから調査内容の確認や情報提供ができます。'
  if (i === audioIndex && v === 'SAION -SR EDITION-') return '109シネマズプレミアム新宿の音響システムです。'
  const def = definitions[i][1].find(([label]) => label === v || label.split('・').includes(v))
  if (def && (i === 9 || i === 10)) return definitions[i][0] + ' ' + def[1]
  if (def) return def[1]
  if (i === 6) return definitions[6][1][2][1]
  if (i === 7) return definitions[7][0]
  if (i === audioIndex && v === '6ch') return 'チャンネル数が6と公表されています。音の配置は資料の表記だけでは分かりません。'
  if (i === audioIndex) return v.split('／').length > 1 ? '複数の対応方式を「／」で区切っています。上映回ごとの音響は劇場でご確認ください。' : definitions[audioIndex][0]
  return definitions[i][0]
}
const tips = new Map()
/**
 * 同じ説明を共有する要素とボタンを関連付ける。
 * @param {globalThis.HTMLElement} btn - ヒントの対象
 * @param {number} i - 列番号
 * @param {string} v - 候補の値
 */
function describe (btn, i, v) {
  if (!Object.hasOwn(definitions, i)) return
  btn.removeAttribute('title'); btn.querySelectorAll('.symbol[title]').forEach(el => el.removeAttribute('title'))
  const msg = brief(i, v)
  if (!tips.has(msg)) {
    const el = document.createElement('span'); el.id = 'definition-' + tips.size; el.hidden = true; el.textContent = msg; el.setAttribute('role', 'tooltip')
    tips.set(msg, el); viewGrid.after(el)
  }
  btn.dataset.brief = tips.get(msg).id; btn.setAttribute('aria-describedby', btn.dataset.brief)
}
let pointing; let delay
/** 表示予約を解除し、ヒントを閉じる。 */
function hideTip () { clearTimeout(delay); tip.hidden = true; pointing = undefined }
/**
 * ボタンの位置を確認してヒントの表示を予約する。
 * @param {globalThis.HTMLElement} btn - ヒントの対象
 * @param {number} [wait] - 表示までのミリ秒
 */
function scheduleTip (btn, wait = 300) {
  if (pointing === btn && !tip.hidden) { clearTimeout(delay); return }
  hideTip(); pointing = btn
  delay = setTimeout(() => {
    if (!btn.isConnected || btn.getClientRects().length === 0 || document.querySelector('dialog[open]')) return hideTip()
    const r = btn.getBoundingClientRect()
    tip.textContent = btn.dataset.group || $(btn.dataset.brief).textContent; tip.hidden = false
    tip.style.left = Math.max(6, Math.min(globalThis.innerWidth - tip.offsetWidth - 6, (r.left + r.right - tip.offsetWidth) / 2)) + 'px'
    tip.style.top = (r.top >= tip.offsetHeight + 9 ? r.top - tip.offsetHeight - 5 : r.bottom + 5) + 'px'
  }, wait)
}
/**
 * ボタンからヒントへの移動中は表示を維持する。
 * @param {Event} [e] - ポインターの移動イベント
 */
function leaveTip (e) {
  if (pointing?.contains(e.relatedTarget) || tip.contains(e.relatedTarget)) return
  clearTimeout(delay); delay = setTimeout(hideTip, 140)
}
viewGrid.addEventListener('pointerover', e => { const b = e.target.closest('[data-brief]'); if (b && e.pointerType !== 'touch')scheduleTip(b) })
viewGrid.addEventListener('pointerout', e => { if (e.target.closest('[data-brief]'))leaveTip(e) })
viewGrid.addEventListener('focusin', e => { if (e.target.matches('[data-brief]:focus-visible'))scheduleTip(e.target) })
viewGrid.addEventListener('focusout', hideTip)
tip.addEventListener('pointerenter', () => clearTimeout(delay)); tip.addEventListener('pointerleave', leaveTip)
document.addEventListener('keydown', e => { if (e.key === 'Escape')hideTip() }, { signal: lifetime.signal })
document.addEventListener('scroll', hideTip, { capture: true, signal: lifetime.signal }); window.addEventListener('resize', hideTip, { signal: lifetime.signal })
document.addEventListener('pointerdown', hideTip, { capture: true, signal: lifetime.signal })
for (const [i, th] of Array.from(document.querySelector('thead tr').cells).entries()) {
  if (!Object.hasOwn(definitions, i)) continue
  if (i >= 8 && i <= 10)th.innerHTML = '<span class="head-term"><span class="prefix">側面スクリーン</span>' + headers[i].slice(7) + '</span>'
  th.append(hintKey(i))
}

/**
 * 4D演出の対応状況を記号に変換する。
 * @param {number} i - 列番号
 * @param {string} v - 候補の値
 * @returns {string} 表示する記号または元の値
 */
function effectLabel (i, v) {
  if (i < 11) return v
  if (v === 'あり') return '✅'
  return v === 'なし' ? '❌' : v
}
// 県旗や土地をイメージした配色。値は色相と背景の濃さの補正値。
const prefColors = new Map([
  ['北海道', [195, 2]], // 雪と氷
  ['青森県', [356, 4]], ['岩手県', [168, 3]], ['宮城県', [148, 1]],
  ['秋田県', [44, 2]], ['山形県', [347, 4]], ['福島県', [327, 2]],
  ['茨城県', [229, 3]], ['栃木県', [98, 3]], ['群馬県', [275, 2]],
  ['埼玉県', [0, 3]], ['千葉県', [215, 3]], ['東京都', [136, 3]], ['神奈川県', [189, 2]],
  ['新潟県', [339, 1]], ['富山県', [202, 2]], ['石川県', [41, 4]],
  ['福井県', [218, 1]], ['山梨県', [285, 3]], ['長野県', [25, 2]],
  ['岐阜県', [172, 1]], ['静岡県', [88, 4]], ['愛知県', [46, 4]], // お茶・金のしゃちほこ
  ['三重県', [158, 2]], ['滋賀県', [205, 4]], ['京都府', [268, 4]],
  ['大阪府', [226, 4]], ['兵庫県', [191, 4]], ['奈良県', [21, 3]], ['和歌山県', [32, 1]],
  ['鳥取県', [48, 2]], ['島根県', [346, 2]], ['岡山県', [333, 2]],
  ['広島県', [357, 3]], ['山口県', [38, 3]],
  ['徳島県', [235, 4]], ['香川県', [62, 2]], ['愛媛県', [31, 4]], ['高知県', [198, 4]],
  ['福岡県', [344, 3]], ['佐賀県', [125, 2]], ['長崎県', [211, 2]], ['熊本県', [7, 4]],
  ['大分県', [84, 2]], ['宮崎県', [35, 4]], ['鹿児島県', [300, 2]], ['沖縄県', [177, 4]]
])
/**
 * 都道府県に対応する配色を使う。
 * @param {string} name - 表示名
 * @returns {globalThis.Node} バッジまたは地名のテキスト
 */
function prefectureBadge (name) {
  const palette = prefColors.get(name)
  if (!palette) return document.createTextNode(name)
  const badge = document.createElement('span')
  badge.className = 'pref-badge'
  badge.textContent = name
  badge.style.setProperty('--hue', palette[0])
  badge.style.setProperty('--tone', palette[1] + '%')
  return badge
}
// グループごとに、公式サイトから採った帯の色、明るい背景用の文字色、暗い背景用の文字色の順。
const chainColors = new Map([
  // ロゴ https://www.tohotheater.jp/responsive/images/module/logo-tohocinemas-01.png
  ['TOHOシネマズ', [['#cf001b', '#727171'], '#bc0019', '#ff909f']],
  // ロゴ https://img.unitedcinemas.jp/image/home/logo4.gif
  ['ユナイテッド・シネマ', [['#1f2c5c', '#f39938', '#1eade5', '#b863a4', '#31b370', '#eb6d8e'], '#1f2c5c', '#abbdf7']],
  // ロゴのSVG https://www.aeoncinema.com/
  ['イオンシネマ', [['#b50080'], '#a70076', '#ff91df']],
  // 公式アイコンの4色と文字色 https://109cinemas.net/icon.svg
  ['109シネマズ', [['#e83817', '#ffe000', '#0074be', '#ec75a2'], '#231815', '#ffede7']],
  // ヘッダーとロゴ https://movieon.jp/test/wp-content/themes/wp-theme-movieon-renewal/assets/css/header-area.css
  ['MOVIE ON', [['#c41230', '#231815'], '#b0112b', '#ff93a5']],
  // ロゴ https://uscinemas.jp/wp-content/themes/cinemax_bootstrap/images/footer_logo.png
  ['USシネマ', [['#000000', '#ffffff'], '#111111', '#f6f6f6']],
  // 公式アプリアイコン https://portal.cinemasunshine.smart-spoke.com/uploads/appli_logo_53acec3e8f.png
  ['シネマサンシャイン', [['#002448', '#000b1d'], '#002448', '#9eceff']],
  // ロゴ https://www.forum-movie.net/images/common/portal/header-logo.svg
  ['フォーラム', [['#007737'], '#006c31', '#75d9a4']],
  // ロゴ https://www.smt-cinema.com/assets/img/img_sidelogo.png
  ['松竹マルチプレックスシアターズ', [['#46529d', '#d74622', '#46a196', '#efbe62'], '#414c94', '#b8c0ff']],
  // https://tjoy.jp/img/common/fav/130_favicon.ico と tjoy.jp の theme-color
  ['T・ジョイ', [['#e60070', '#fdbf00', '#547bb7'], '#ba000e', '#ff978d']],
  // primary / secondary https://humax-cinema.co.jp/wp-content/themes/original/assets/css/common.css
  ['HUMAXシネマズ', [['#163a64', '#cba373'], '#163a64', '#aacbf1']],
  // 公式アイコン https://cinema.korona.co.jp/uploads/favicon_e9ae7a91c5.png
  ['コロナシネマワールド', [['#c30e23', '#132b88'], '#b00c20', '#ff929f']],
  // 見出しと白抜きロゴ https://www.nakanihonkogyo.co.jp/css/style.css
  ['中日本興業', [['#001e34', '#ffffff'], '#001e34', '#a8d4f4']],
  // ロゴ https://earthcinemas.co.jp/wp-content/uploads/2019/10/EarthCinemas_logo.png
  ['アースシネマズ', [['#0054a6'], '#0054a6', '#90c6ff']],
  // ロゴ https://www.furec.jp/_asset2019/img/logo.png
  ['フューレック', [['#4c413c', '#abcd03'], '#4c413c', '#ddcfc8']],
])
const groupIcons = JSON.parse($('groupIcons').textContent)
const groupInks = new Map([
  ['TOHOシネマズ', 'paper'], ['イオンシネマ', 'paper'], ['フューレック', 'paper'],
  ['HUMAXシネマズ', 'humax'], ['MOVIE ON', 'movie'], ['中日本興業', 'nakanihon'],
  ['シネマサンシャイン', 'sunshine'], ['フォーラム', 'forum']
])
/**
 * グループ名を代替テキストにしたロゴを作る。
 * @param {string} group - グループ名
 * @returns {globalThis.HTMLImageElement} ロゴ画像
 */
function groupIcon (group) {
  const img = document.createElement('img')
  img.className = 'group-icon'; img.alt = ''; img.src = groupIcons[group]
  const ink = groupInks.get(group)
  if (ink) {
    img.dataset.ink = ink
    img.style.setProperty('--ink-filter', 'url(#group-' + ink + ')')
  }
  return img
}
/**
 * グループ名を確認できるボタンを作る。
 * @param {string} group - グループ名
 * @returns {globalThis.HTMLButtonElement} ロゴのボタン
 */
function groupButton (group) {
  const btn = document.createElement('button')
  btn.type = 'button'; btn.className = 'group-button'; btn.dataset.brief = ''; btn.dataset.group = group
  btn.setAttribute('aria-label', 'グループ名を表示\u{3000}' + group)
  btn.append(groupIcon(group))
  btn.addEventListener('click', () => scheduleTip(btn, 0))
  return btn
}
/**
 * グループの配色を使って名前を表示する。
 * @param {string} group - グループ名
 * @returns {globalThis.Node} バッジまたはグループ名
 */
function groupBadge (group) {
  const colors = chainColors.get(group)
  if (!colors) return document.createTextNode(group)
  const [mark, light, dark] = colors
  const badge = document.createElement('span')
  badge.className = 'chain-badge'
  badge.textContent = group
  badge.style.setProperty('--chain-light', light)
  badge.style.setProperty('--chain-dark', dark)
  const stops = mark.map((color, i) => color + ' ' + (100 * i / mark.length) + '% ' + (100 * (i + 1) / mark.length) + '%')
  badge.style.setProperty('--chain-mark', mark.length === 1 ? mark[0] : 'linear-gradient(to bottom,' + stops.join(',') + ')')
  return badge
}
/**
 * 項目に応じて比率図、バッジ、テキストを選ぶ。
 * @param {number} i - 列番号
 * @param {string} value - 項目の値
 * @returns {globalThis.Node} 一覧とフィルターの表示要素
 */
function statusLabel (i, value) {
  if (i === 6) return ratioFigures(value)
  if (i === 9 || i === 10) {
    const path = definitions[i][1].find(([label]) => label === value)?.[2]
    if (!path) return document.createTextNode(value)
    const label = document.createElement('span')
    label.className = 'side-diagram'
    label.innerHTML = diagramSvg(i, value, path, true)
    label.append(value)
    return label
  }
  if (i === formatIndex && formatBadges.has(value)) return formatBadges.get(value).cloneNode(true)
  if (i === groupIndex) {
    const label = document.createElement('span'); label.className = 'group-choice'
    label.append(groupIcon(value), groupBadge(value)); return label
  }
  if (i === prefIndex) return prefectureBadge(value)
  const key = value
  let style
  if (i === 8) style = ({ 新型: 'positive', 旧型: 'negative', 未確認: 'neutral' })[key]
  else if (i >= 11) style = ({ 共通: 'neutral', あり: 'positive', なし: 'negative', 休止情報: 'caution', 終了報告: 'negative', 未確認: 'neutral' })[key]
  if (i === videoIndex && value.includes('／GT')) {
    const label = document.createElement('span')
    label.style.textWrap = 'balance'; label.append('IMAXレーザー／', document.createElement('wbr'), 'GTテクノロジー')
    return label
  }
  if (!style) return document.createTextNode(value)
  const tag = document.createElement('i'); tag.className = 'status ' + style; tag.textContent = effectLabel(i, value)
  if (tag.textContent !== value) {
    tag.classList.add('symbol'); tag.title = value; tag.setAttribute('role', 'img'); tag.setAttribute('aria-label', value)
  }
  return tag
}
const visionFormat = 'Dolby Vision+Atmos'
const isDolby = format => format === 'Dolby Cinema' || format === visionFormat
const body = viewGrid.querySelector('tbody')
const deferred = $('deferred-rows')
const rowElements = [...body.rows, ...(deferred?.content.querySelectorAll('tr') ?? [])]
const rows = rowElements.map(el => {
  const cells = Array.from(el.cells, (cell, i) => i === 3 ? cell.querySelector('.room-name').textContent : cell.textContent)
  for (const [i] of effectColumns) {
    if (cells[i] !== '-' || !isExcludedByFormat(cells[4], i)) continue
    cells[i] = 'なし'
    el.cells[i].classList.remove('na')
    el.cells[i].dataset.excluded = ''
  }
  const format = cells[formatIndex]
  if (!formatBadges.has(format))formatBadges.set(format, el.cells[formatIndex].querySelector('strong'))
  const seats = Number(cells[5])
  const hasDolby = isDolby(cells[4])
  if (hasDolby)el.dataset.dolby = ''
  const screenId = el.cells[venueIndex].querySelector('.theater').href + '|' + cells[3]
  const terms = [...cells]
  if (cells[4] === 'MX4D') {
    terms.push(...Object.values(mxNames), '水しぶき 突き上げ 地響き')
  } else if (is4D(cells[4])) {
    for (const [name, effect] of Object.entries(seatEffects)) {
      if (['あり', '共通'].includes(cells[headers.indexOf(name)])) terms.push(effect[1])
    }
  }
  if (cells[4] === 'IMAX') {
    terms.push('アイマックス')
    if (cells[videoIndex].includes('GT')) terms.push('レーザーGT GTレーザー 4K')
    else terms.push(cells[videoIndex].includes('レーザー') ? '4K' : '2K')
  }
  terms.push(seats + '席')
  if (hasDolby) terms.push('ドルビービジョン ドルビーアトモス')
  if (cells[4] === 'Dolby Cinema') terms.push('ドルビーシネマ')
  else if (cells[4] === visionFormat) terms.push('ベスティア BESTIA IN Dolby Vision+Atmos Dolby Vision + Atmos')
  const text = norm(terms.join(' '))
  return { el, cells, text, screenId }
})
const proof = $('proof-box')
const proofTarget = {}
$('proof-report').addEventListener('click', () => {
  const { row, index } = proofTarget
  openReport(row.el.cells[index], row.cells, index, row.cells[index] !== '未確認')
})
$('proof-close').addEventListener('click', () => proof.close())
proof.addEventListener('click', e => {
  const r = proof.getBoundingClientRect()
  if (e.target === proof && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))proof.close()
})
const dateLabels = { checked: '最終確認日', research: '最終調査日', record: '掲載記録日' }
/**
 * 出典ダイアログに確認日、調査日、記録日のいずれかを表示する。
 * @param {object} r - 表示するスクリーンの行
 * @param {number} i - 列番号
 */
function showFieldDate (r, i) {
  const box = $('proof-date'); const stamp = JSON.parse(r.el.dataset.dates || '{}')[i]
  box.replaceChildren()
  if (Object.hasOwn(r.el.cells[i].dataset, 'excluded')) { box.textContent = '上映方式による判定'; return }
  if (!stamp) { box.textContent = '確認日未記録'; return }
  const [kind, iso] = stamp; const [y, m, d] = iso.split('-').map(Number)
  const time = document.createElement('time')
  time.dateTime = iso; time.textContent = y + '年' + m + '月' + d + '日'
  box.append(dateLabels[kind], time)
  const hint = document.createElement('small')
  const pendingText = kind === 'research' ? '個別に調べた日の記録です。' : 'この項目の確認日は未記録です。'
  hint.textContent = kind === 'checked' ? '掲載内容を資料と照合' : pendingText
  box.append(hint)
}
// Identify the specific publisher or contributor, including on posting platforms.
const sourceSites = {
  'cj4dplex.com': 'CJ 4DPLEX',
  'movieon.jp': 'ムービーオンやまがた',
  'humax-cinema.co.jp': 'HUMAXシネマズ',
  'furec.jp': 'フューレック',
  'imax.furec.jp': '福山エーガル8シネマズ',
  'smt-cinema.com': '松竹マルチプレックスシアターズ',
  'midland-sq-cinema.jp': 'ミッドランドスクエア シネマ',
  'tohocinemas.co.jp': 'TOHOシネマズ',
  'dolby.com': 'Dolby',
  '109cinemas.net': '109シネマズ',
  'tjoy.jp': 'T・ジョイ',
  'earthcinemas.co.jp': 'アースシネマズ',
  'unitedcinemas.jp': 'ユナイテッド・シネマ',
  'img.unitedcinemas.jp': 'ユナイテッド・シネマ',
  'aeoncinema.com': 'イオンシネマ',
  'aeonentertainment.jp': 'イオンエンターテイメント',
  'cinema.korona.co.jp': 'コロナシネマワールド',
  'cinemasunshine.co.jp': 'シネマサンシャイン',
  'uscinemas.jp': 'USシネマ',
  'forum-movie.net': 'フォーラム',
  'image.forum-movie.net': 'フォーラム',
  'tohotheater.jp': 'TOHOシネマズ'
}
const outsideSites = {
  'eiga.com': ['個人投稿', '映画.com · 菊千代'],
  'cinebad.net': ['比較記事', 'cinebad.net'],
  'hirofun.com': ['比較資料', 'hirofun.com'],
  'idomizu.dev': ['比較記事', 'idomizu.dev'],
  's-style.machico.mu': ['取材記事', 'S-style Web'],
  'snr.co.jp': ['取材記事', 'サンライズ社'],
  'filmarks.com': ['鑑賞記', 'Filmarks'],
  'av.watch.impress.co.jp': ['取材記事', 'AV Watch'],
  'meieki.keizai.biz': ['報道写真', '名駅経済新聞'],
  'cinra.net': ['取材記事', 'CINRA'],
  'gigazine.net': ['取材記事', 'GIGAZINE'],
  'higacythm.com': ['鑑賞記', 'ヒガシィズム'],
  'phileweb.com': ['取材記事', 'PHILE WEB'],
  'ride-on-movie.com': ['鑑賞記', '映画館紹介'],
  'buminchan.net': ['鑑賞記'],
  'fukuoka-times.jp': ['取材記事'],
  'tanamon.hatenablog.jp': ['鑑賞記'],
  'movie.jorudan.co.jp': ['施設情報', '映画の時間'],
  'livewalker.com': ['施設情報', 'LiveWalker'],
  'cinefav.com': ['座席評', 'シネファボ'],
  'ja.wikipedia.org': ['百科事典', 'Wikipedia'],
  'detail.chiebukuro.yahoo.co.jp': ['Q&A', 'Yahoo!知恵袋'],
  'cinema.eiga.com': ['報道記事', '映画.com'],
  'cinema.ne.jp': ['比較記事', 'cinema.ne.jp'],
  'mart-magazine.com': ['体験記事', 'Mart'],
  'cinemadeamo.com': ['施設情報', 'シネマ・デ・アモ'],
  'iko-yo.net': ['施設情報', 'いこーよ'],
  'asoview.com': ['施設情報', 'アソビュー！'],
  'lmaga.jp': ['取材記事', 'Lmaga.jp'],
  'narakko.jp': ['取材記事', 'Narakko'],
  'expydoc.com': ['資料転載', 'expydoc.com'],
  'chikushino.aeonmall.jp': ['施設公式', 'イオンモール筑紫野'],
  'parcocity.jp': ['施設公式', 'PARCO CITY'],
  'zest-system.com': ['鑑賞記', 'ゼストシステム'],
  'freetherock.com': ['施設情報'],
  'donohako.com': ['施設情報'],
  'art-filmfest.com': ['施設情報'],
  'asd-ykmr.online': ['比較資料'],
  'kozutsumi.net': ['比較資料'],
  'ne.jp': ['比較資料'],
  'nire.com': ['現地記録'],
  'trga.psumega.net': ['鑑賞記'],
  'emifulunlun.blogspot.com': ['ブログ'],
  'tabetainjya.com': ['取材記事'],
  's-imanani.com': ['取材記事'],
  'tohto.ne.jp': ['体験記事'],
  'tokujin.jp': ['体験記事'],
  'nobuneko.com': ['鑑賞記'],
  'kanimiso.blog.jp': ['鑑賞記'],
  'nandakke.hatenadiary.com': ['鑑賞記'],
  'ryukyu.link': ['劇場紹介'],
  'localtomiya.com': ['劇場紹介'],
  'kagoshima-sunday.com': ['劇場紹介'],
  'ehimedia.jp': ['劇場紹介'],
  'cinematograph.jp': ['劇場紹介']
}
/**
 * 出典のラベルとURLから発信元と資料の種類を読み取る。
 * @param {string[]} source - 資料名とURLの組
 * @returns {object} 出典の表示情報
 */
function sourceInfo (source) {
  const [label, href] = source
  const url = new URL(href); const host = url.hostname.replace(/^www\./, ''); const path = url.pathname
  const account = path.split('/', 2)[1]
  const official = sourceSites[host]
  let [kind, publisher = host] = outsideSites[host] || ['参考資料']
  if (official) {
    publisher = official
    if (host === 'dolby.com' || host === 'cj4dplex.com')kind = 'メーカー公式'
    else if (host === 'aeonentertainment.jp' || path.startsWith('/news/') || path.includes('/release/') || /公式導入資料/.test(label))kind = '公式発表'
    else if (/共通演出案内|公式演出一覧/.test(label))kind = '系列公式'
    else kind = '劇場公式'
  } else {
    switch (host) {
      case 'prtimes.jp': {
        kind = '公式発表'
        const company = { '000023468': 'CJ 4DPLEX', '000001956': '109シネマズ', '000034304': 'ユナイテッド・シネマ', '000024925': 'シネマサンシャイン' }[path.split('.').at(-2)]
        publisher = company ? company + ' · PR TIMES' : 'PR TIMES'

        break
      }
      case 'x.com':
      case 'note.com':
        publisher = (host === 'x.com' ? 'X' : 'note') + ' · @' + account
        if (host === 'x.com') kind = /比較|ビスタ6館/.test(label) ? '比較資料' : '個人投稿'
        else kind = /比較|OwlCat|体感評価|池袋と豊洲/.test(label) ? '比較記事' : '鑑賞記'

        break
      case 'funtadelei4dx.exblog.jp':
        kind = label.includes('鑑賞記') ? '鑑賞記' : '比較資料'

        break
      case 'ameblo.jp':
        kind = label.includes('取材') ? '体験記事' : '鑑賞記'; publisher = 'Amebaブログ · ' + account

        break
 // No default
    }
  }
  let topic = label
  if (label === '公式') {
    const siteName = path.includes('screenx') ? '公式サイト・ScreenXの紹介' : '公式サイト・施設案内'
    topic = kind === '公式発表' ? '公式発表・導入情報' : siteName
  } else if (label === '資料')topic = host === 'cinema.ne.jp' ? '4DX全国一覧' : 'スクリーン情報'
  else if (label === '一覧' && host === 'ja.wikipedia.org')topic = '一覧・' + decodeURIComponent(path.split('/').pop())
  else if (label === '更新' || label === '更新情報')topic = label + '・熱風の対応状況'
  else if (label === '全国比較' || label === '関東比較')topic = label + '・ScreenX'
  else if (label === '館別設備・音響・公式寸法')topic = '館別設備・座席数・寸法・音響'
  else if (label === '公式施設案内・寸法')topic = '施設案内・座席数・寸法'
  else if (label === '座席・寸法')topic = label + '（4DX）'
  else if (label === '公式・音響')topic = kind === '公式発表' ? '音響設備の導入発表' : '施設案内・音響設備'
  else if (label === '座席' && kind === '劇場公式')topic = '施設案内・座席数'
  else if (label === '音響' && kind === '劇場公式')topic = '施設案内・音響設備'
  else if (label === '公式演出一覧')topic = '公式演出一覧・劇場ごとの違い'
  else if (label === '公式効果表')topic = '公式効果表・4DXの対応演出'
  if (label.startsWith('公式導入資料\u{3000}'))topic = label.replace('公式導入資料\u{3000}イオンエンターテイメント「4DX」導入発表', '公式導入資料・4DX')
  if (label.startsWith('公式・音響\u{3000}'))topic = '施設紹介・音響設備'
  if (label.startsWith('公式寸法・音響\u{3000}'))topic = '施設案内・スクリーン寸法と音響'
  if (label.startsWith('公式寸法\u{3000}'))topic = '施設案内・スクリーン寸法'
  if (label.startsWith('公式4DX機能\u{3000}'))topic = '公式4DX機能・対応演出'
  if (label.startsWith('座席\u{3000}'))topic = '座席数・施設案内'
  if (label.startsWith('共通演出案内\u{3000}'))topic = '共通演出案内・4DX'
  if (label === '座席' && host === 'funtadelei4dx.exblog.jp')topic = '座席・4DX設備の比較'
  if (path.endsWith('.pdf') && !topic.includes('PDF'))topic += '（PDF）'
  return { label, href, host, path, kind, publisher, topic }
}
/**
 * 資料の種類と発信元を示すリンクを作る。
 * @param {object} s - 資料の表示情報
 * @returns {globalThis.HTMLAnchorElement} 出典へのリンク
 */
function sourceLink (s) {
  const a = document.createElement('a')
  a.dataset.label = s.label; a.href = s.href; a.target = '_blank'; a.rel = 'noopener noreferrer'
  a.title = s.publisher + '（' + s.host + '）'
  for (const [cls, text] of [['topic', s.topic], ['kind', s.kind], ['publisher', s.publisher]]) {
    const span = document.createElement('span')
    span.className = cls; span.textContent = text; a.append(span)
  }
  const arrow = document.createElement('span'); arrow.className = 'out'; arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗'
  a.append(arrow)
  return a
}
/**
 * スクリーンと座席数の項目で劇場公式の案内を表示する。
 * @param {object} r - 表示するスクリーンの行
 * @param {number} i - 列番号
 */
function showSeatAccess (r, i) {
  const box = $('seat-access')
  box.replaceChildren()
  box.hidden = true
  if (i !== 3 && i !== 5) return
  const screen = r.el.cells[3].querySelector('a.screen-link')
  const seat = r.el.cells[3].querySelector('a.seatmap')
  const schedule = r.el.dataset.schedule
  /**
   * 公式案内を別タブで開くリンクを追加する。
   * @param {string} url - 公式ページのURL
   * @param {string} label - 表示名
   * @param {boolean} [isSecondary] - 補助リンクか
   */
  function addLink (url, label, isSecondary = false) {
    const link = document.createElement('a')
    link.href = url; link.textContent = label; link.target = '_blank'; link.rel = 'noopener noreferrer'
    if (isSecondary)link.className = 'secondary-map'
    box.append(link)
  }
  addLink(screen.href, '劇場公式の施設案内を見る')
  if (seat)addLink(seat.href, '劇場公式の座席表を見る')
  if (schedule) {
    addLink(schedule, '公式の上映スケジュールを開く', true)
    if (!seat) {
      const hint = document.createElement('p')
      hint.textContent = '販売中の上映回を選ぶと、座席を確認できる場合があります。'
      if (r.cells[groupIndex] === 'USシネマ')hint.textContent += '座席選択の前に個人情報の入力が必要な場合があります。'
      box.append(hint)
    }
  }
  if (r.el.dataset.cinefav) {
    addLink(r.el.dataset.cinefav, 'シネファボの座席口コミページを開く', true)
    box.lastElementChild.classList.add('cinefavPage')
  }
  box.hidden = !box.childElementCount
}
/**
 * 対象セルの資料と確認日、情報提供先を表示する。
 * @param {object} r - 表示するスクリーンの行
 * @param {number} i - 列番号
 */
function showProof (r, i) {
  hideTip(); closePanel(false)
  const v = r.cells[i]; const col = i === 5 ? '座席数' : document.querySelector('thead tr').cells[i].textContent
  const room = r.cells[3]; const place = r.cells[venueIndex] + ' ／ ' + (/^\d+$/.test(room) ? 'スクリーン' + room : room)
  const cell = r.el.cells[i]
  const isMissing = v === '未確認'
  const isPartial = !isMissing && isIncomplete(i, v)
  const correctionLabel = isPartial ? '情報を追加・訂正する' : '訂正を知らせる'
  $('proofReportText').textContent = isMissing ? '情報を提供する' : correctionLabel
  proofTarget.row = r
  proofTarget.index = i
  $('proofPlace').textContent = place
  $('proofTitle').textContent = col + '\u{3000}' + v + (i === 7 && v.includes('×') ? ' m' : '')
  showFieldDate(r, i)
  showSeatAccess(r, i)
  let context = i === 3 ? '座席数\u{3000}' + r.cells[5] : ''
  if (i === 6 && r.cells[7].includes('×')) {
    context = '正面スクリーンサイズ\u{3000}' + r.cells[7] + ' m'
    if (['4DX', 'MX4D'].includes(r.cells[4]) && !r.cells[notesIndex].includes('館内写真'))context += '。掲載寸法の幅と高さから比率を計算しています。'
  }
  if (i === 6 && r.cells[venueIndex].includes('かほく'))context += '。寸法は劇場公式、シネスコの分類は全国比較に基づきます。'
  if (i === 7)context = '正面スクリーン比率\u{3000}' + r.cells[6]
  if (i === videoIndex)context = brief(videoIndex, v)
  if (r.cells[4] === 'IMAX') {
    if (i === 5 && r.cells[venueIndex].includes('ららぽーと安城'))context = '定員260人から車いすスペース2台分を除いています。'
    else if (i === 6)context = r.cells[videoIndex] + 'で上映できる最大の画角です。スクリーンの実寸比とは異なる場合があります。実際の映像の比率は作品やシーンによって変わります。'
    else if (i === 7) {
      if (r.el.dataset.refs.includes('別資料')) context = '資料によって寸法が異なるため、目安を掲載しています。各資料の数値は下のリンクで確認できます。'
      else if (v.startsWith('約')) context = '座席の配置や場内写真などから比較記事の筆者が推定した概算です。幅 × 高さをメートルで示しています。'
      else context = r.cells[6] === '1.43:1' ? '劇場の公表値です。幅 × 高さをメートルで示しています。' : '比較資料に基づく参考値です。改装などにより現状と異なる場合があります。'
    }
  }
  if (i === 6 && !isMissing && isDolby(r.cells[4]))context += r.cells[7] === '未確認' ? '劇場別の比較記事に基づく分類です。' : '。公式の寸法から比率を計算しています。'
  if (i === audioIndex)context = '設備の対応状況です。実際の音響は作品や上映回によって異なります。'
  if (isEffect(i))context = v === '共通' ? '方式または系列の共通案内に記載があります。この館での対応は未確認です。' : '実際の演出は作品や設備の状態によって変わります。'
  if (Object.hasOwn(cell.dataset, 'excluded'))context = 'MX4Dの演出一覧に「' + headers[i] + '」は含まれていないため、この表では「なし」としています。'
  else if (isSeatEffect(i)) {
    const desc = seatEffects[headers[i]][r.cells[4] === 'MX4D' ? 2 : 1]
    const stateText = ({ なし: 'この館では非対応との報告があります。', 未確認: 'この館の対応を確認できませんでした。', 共通: meanings['共通'] })[v] ?? 'この館での対応を示す資料があります。実際の演出は作品や上映回によって異なります。'
    context = r.cells[4] + 'の演出\u{3000}' + desc + ' ' + stateText
  } else if (r.cells[4] === 'MX4D' && isEffect(i))context = mxNames[headers[i]] + '。' + effects[headers[i]] + ' 実際に使われる演出は作品や設備の状態で変わります。'
  else if (v === '未確認')context = 'この項目は確認できていません。以下はスクリーン全体の参考資料です。'
  const conflicts = JSON.parse(r.el.dataset.conflicts || '[]')
  const conflict = conflicts.includes(i)
  if (conflict)context = '資料によって判定が分かれています。'
  if (i === 4 && r.cells[4] === visionFormat)context = 'Dolby Cinemaでは劇場の設計にもドルビーの仕様があります。Dolby Vision+Atmosでは劇場側が設計したシアターに両技術を導入します。'
  if (i !== notesIndex && !isSeatEffect(i) && !Object.hasOwn(cell.dataset, 'excluded') && (r.cells[4] !== 'IMAX' || [3, 5].includes(i)) && !(i === 4 && r.cells[4] === visionFormat) && r.cells[notesIndex] !== '—' && r.cells[notesIndex] !== '-')context += (context ? '\u{3000}' : '') + r.cells[notesIndex]
  $('proofContext').textContent = context
  const description = JSON.parse(r.el.dataset.descriptions || '{}')[i]
  if (description)$('proofContext').textContent = description
  const refs = JSON.parse(r.el.dataset.refs).map(value => sourceInfo(value))
  const chosen = (JSON.parse(r.el.dataset.citations)[i] || []).map(index => refs[index])
  if (conflicts.includes(8) && (i === 8 || i === notesIndex)) {
    for (const source of chosen) {
      if (['全国比較', '関東比較'].includes(source.label))source.topic = source.label + '（' + (source.label === '全国比較' ? '新型' : '旧型') + 'と記載）'
    }
  }
  const official = refs.slice(0, Number(r.el.dataset.common)).filter(s => ['劇場公式', '系列公式', '公式発表', '施設公式'].includes(s.kind))
  const rest = chosen.length > 0 ? official.filter(s => chosen.every(c => c.href !== s.href)) : []
  if (i === 17 && chosen.some(s => s.label === '更新情報'))$('proofContext').textContent = '対応館一覧に掲載がないことから「なし」としています。劇場による非対応の明記は確認できていません。'
  if (i === 17 && v === 'あり' && chosen.some(s => s.label.includes('熱風の導入発表'))) {
    $('proofContext').textContent = '2017年の導入発表に基づく情報です。現在の稼働状況は未確認です。'
  }
  const isSurvey = i === 9 || i === 10 || ['Dolby Cinema', 'IMAX', 'MX4D'].includes(r.cells[4]) || isSeatEffect(i)
  let heading = col + 'の出典'
  if (conflict) heading = '記載が異なる資料'
  else if (isMissing && isSurvey) heading = '調査した資料'
  else if (chosen.length === 0) heading = 'スクリーンの参考資料'
  else if (v === '共通') heading = '方式・系列の共通案内'
  $('proofHeading').textContent = heading
  $('proofLinks').replaceChildren(...(chosen.length > 0 ? chosen : official).map(value => sourceLink(value)))
  $('proofMore').open = false; $('proofMore').hidden = rest.length === 0
  $('moreLinks').replaceChildren(...rest.map(value => sourceLink(value)))
  proof.showModal(); proof.scrollTop = 0
}
const requestStatuses = new Set(['未確認', '共通', '休止情報', 'デジタル（詳細不明）'])
/**
 * 追加情報を募る項目か判定する。
 * @param {number} index - 列番号
 * @param {string} value - 項目の値
 * @returns {boolean} 情報提供の対象なら真
 */
function isIncomplete (index, value) {
  return index >= 6 && index <= audioIndex && requestStatuses.has(value)
}
const sourceIcon = document.querySelector('.source-legend svg'); const requestIcon = document.querySelector('.request-legend svg')
/**
 * 出典や図形はその行を初めて表示するときに組み立てる。
 * @param {object} r - スクリーンの行
 */
function prepareRow (r) {
  if (r.prepared) return
  r.prepared = true
  const { el, cells } = r
  el.cells[groupIndex].dataset.group = cells[groupIndex]
  el.cells[groupIndex].replaceChildren(groupButton(cells[groupIndex]))
  el.cells[prefIndex].replaceChildren(prefectureBadge(cells[prefIndex]))
  for (let i = 8; i < audioIndex; i++)el.cells[i].replaceChildren(statusLabel(i, cells[i]))
  for (let i = 3; i < headers.length; i++) {
    const cell = r.el.cells[i]; const v = r.cells[i]
    if (i === formatIndex || v === '-' || (i === notesIndex && v === '—') || cell.querySelector('a')) continue
    const fact = document.createElement('span'); const value = document.createElement('span')
    fact.className = 'fact'; value.className = 'cell-value'
    value.append(...cell.childNodes)
    if (i === 7 && v.includes('／')) {
      value.classList.add('dual-size')
      value.replaceChildren(...v.split('／').map((part, n) => {
        const size = document.createElement('span'); size.textContent = (n ? '／' : '') + part; return size
      }))
    }
    describe(value, i, v)
    addProofButton({ r, i, cell, value, fact, v })
  }
  if (r.compatibility)renderCompatibility(r)
  const ratio = el.cells[6].querySelector('.cell-value')
  if (ratio)ratio.replaceChildren(ratioFigures(cells[6]))
  if (cells[3].length > 7)el.cells[3].querySelector('.screen-link').classList.add('long-room')
  if (!el.dataset.cinefav) return
  const a = document.createElement('a')
  a.href = el.dataset.cinefav; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.className = 'review-link'
  a.title = 'シネファボで' + cells[venueIndex] + '（' + cells[3] + '）の座席口コミページを開く（別タブ）'
  a.setAttribute('aria-label', a.title)
  const icon = document.querySelector('.review-legend .review-mark').cloneNode(true)
  icon.alt = 'シネファボ'
  a.append(icon)
  el.cells[3].querySelector('.room-links').append(a)
}

/**
 * 値と出典ボタンをひとまとまりにする。
 * @param {object} parts - 行、列番号と表示要素
 */
function addProofButton (parts) {
  const { r, i, cell, value, fact, v } = parts
  const b = document.createElement('button'); const isPending = isIncomplete(i, v)
  b.type = 'button'; b.className = isPending ? 'proof needsInfo' : 'proof'
  const info = Object.hasOwn(cell.dataset, 'excluded') ? '上映方式による判定と出典' : '出典・確認日'
  b.title = isPending ? '出典・確認日を確認して情報を提供する' : info + 'を見る'
  b.setAttribute('aria-controls', 'proof-box'); b.setAttribute('aria-haspopup', 'dialog')
  b.setAttribute('aria-label', r.cells[venueIndex] + '（' + r.cells[3] + '）' + headers[i] + 'の' + info + (isPending ? '・情報提供' : ''))
  if (value.dataset.brief)b.setAttribute('aria-describedby', value.dataset.brief)
  b.append((isPending ? requestIcon : sourceIcon).cloneNode(true))
  b.addEventListener('click', () => showProof(r, i))
  fact.append(value, b); cell.append(fact)
}
$('contribute').hidden = rows.every(r => r.cells.every((value, i) => !isIncomplete(i, value)))
const reportBox = $('report-box'); const reportDraft = $('report-draft'); const reportPost = $('report-post')
const draftByCell = new WeakMap()
let activeCell
/** 入力中の文面をセルごとに保存し、投稿用リンクを更新する。 */
function updateReport () {
  const text = reportDraft.value
  draftByCell.set(activeCell, text)
  $('report-feedback').textContent = ''
  if (!text.trim()) {
    reportPost.removeAttribute('href')
    reportPost.setAttribute('aria-disabled', 'true')
    return
  }
  const post = new URL($('request-post').href)
  post.searchParams.set('text', text)
  reportPost.href = post.href
  reportPost.removeAttribute('aria-disabled')
}
reportDraft.addEventListener('input', updateReport)
$('report-close').addEventListener('click', () => reportBox.close())
$('reportCopy').addEventListener('click', async () => {
  const cell = activeCell; const text = reportDraft.value
  if (!text.trim()) { reportDraft.focus(); return }
  try {
    await navigator.clipboard.writeText(text)
    if (activeCell === cell && reportDraft.value === text)$('report-feedback').textContent = '投稿文をコピーしました。'
  } catch {
    if (activeCell !== cell || !reportBox.open) return
    reportDraft.select()
    $('report-feedback').textContent = '選択した投稿文を端末のコピー機能でコピーしてください。'
  }
})
/**
 * 情報提供の対象を特定できるよう劇場名と項目名を組み立てる。
 * @param {string[]} cells - 掲載値の一覧
 * @param {number} index - 列番号
 * @returns {object} 掲載場所と項目名
 */
function reportDetails (cells, index) {
  const room = /^\d+$/.test(cells[3]) ? 'スクリーン' + cells[3] : cells[3]
  const place = cells[venueIndex] + '\u{3000}' + room + (room === cells[4] ? '' : '（' + cells[4] + '）')
  const field = index === 5 ? '座席数' : document.querySelector('thead tr').cells[index].textContent
  const topic = isEffect(index) ? cells[4] + 'の演出「' + field + '」' : field
  return { place, topic }
}
/**
 * セルに応じた下書きで情報提供のダイアログを開く。
 * @param {globalThis.HTMLElement} cell - 情報提供の対象セル
 * @param {string[]} cells - 掲載値の一覧
 * @param {number} index - 列番号
 * @param {boolean} isCorrection - 訂正として開くか
 */
function openReport (cell, cells, index, isCorrection) {
  closePanel(false)
  const { place, topic } = reportDetails(cells, index)
  const value = cells[index]
  let status = value
  if (value === '共通') status = '方式・系列の共通案内のみ'
  else if (index === 5) status += '席'
  else if (index === 7 && value.includes('×')) status += ' m'
  const prompt = index === 7 ? '正面スクリーンサイズ（幅×高さ、m）' : topic
  const excerpt = status.length > 35 ? status.slice(0, 34) + '…' : status
  const isPartial = isCorrection && isIncomplete(index, value)
  const correctionField = isPartial ? '追加・訂正内容' : '訂正内容'
  const draft = (isCorrection ? '@munieru_jp えいすくの掲載内容について\n' + place + '\n' + topic + '（掲載中）：' + excerpt + '\n' + correctionField : '@munieru_jp えいすくへの情報提供\n' + place + '\n' + prompt) + '：\n確認時期・参考URL：'
  activeCell = cell
  const reportTitle = isCorrection ? '掲載内容の訂正を知らせる' : '情報提供'
  $('reportTitle').textContent = isPartial ? '情報の追加・訂正' : reportTitle
  $('report-place').textContent = place
  $('report-status').textContent = topic + ' ／ ' + status
  $('report-help').textContent = (isCorrection && !isPartial ? '正しい内容と、分かれば確認時期や参考URLをご記入ください。' : '分かる範囲で内容や確認時期、参考URLをご記入ください。') + 'Xの投稿画面で公開するまでは投稿されません。'
  reportDraft.value = draftByCell.get(cell) ?? draft
  updateReport()
  reportBox.showModal(); reportBox.scrollTop = 0
  const pos = reportDraft.value.indexOf('：\n') + 1
  reportDraft.setSelectionRange(pos || reportDraft.value.length, pos || reportDraft.value.length)
}
const compactScreen = globalThis.matchMedia('(max-width: 700px)')
let savedLayout
try { savedLayout = localStorage.getItem('screenx-layout') } catch {}
if (!['table', 'cards'].includes(savedLayout))savedLayout = undefined
/**
 * リストの値やリンクを利用してカードを組み立てる。
 * @param {object} r - 表示するスクリーンの行
 * @returns {globalThis.HTMLElement} 1スクリーンのカード
 */
function makeCard (r) {
  const card = document.createElement('article')
  /**
   * カードに要素を追加する。
   * @param {globalThis.HTMLElement} parent - 追加先
   * @param {string} tag - タグ名
   * @param {string} [className] - CSSクラス
   * @param {string} [text] - 表示テキスト
   * @returns {globalThis.HTMLElement} 追加した要素
   */
  function part (parent, tag, className, text) {
    const node = document.createElement(tag)
    if (className)node.className = className
    if (text)node.textContent = text
    parent.append(node)
    return node
  }
  // Reuse the table's links, status symbols, and source information.
  /**
   * リストのリンクや出典ボタンをカードの項目に引き継ぐ。
   * @param {globalThis.HTMLElement} parent - 追加先
   * @param {number} i - 列番号
   * @param {string} label - 表示名
   * @param {string} [extra] - 追加するCSSクラス
   */
  function field (parent, i, label, extra = '') {
    const cell = r.el.cells[i]; const link = cell.querySelector('a.screen-link')
    const item = link ? link.cloneNode(false) : document.createElement('div')
    item.classList.add('card-field')
    if (extra)item.classList.add(extra)
    if (Object.hasOwn(cell.dataset, 'excluded'))item.classList.add('format-excluded')
    if (label) {
      const term = part(item, 'span', 'card-label', label)
      if (Object.hasOwn(definitions, i)) {
        item.classList.add('with-key')
        term.append(hintKey(i))
      }
    }
    const value = part(item, 'span', 'card-value'); const fact = cell.querySelector('.fact')
    if (fact) {
      const copy = fact.cloneNode(true)
      copy.querySelector('.proof').addEventListener('click', () => showProof(r, i))
      if (i === 7 && r.cells[i].includes('×'))copy.querySelector('.cell-value').textContent = r.cells[i] + ' m'
      value.append(copy)
    } else {
      const { childNodes } = link || cell
      for (const child of childNodes) if (!child.classList?.contains('compat'))value.append(child.cloneNode(true))
    }
    parent.append(item)
  }
  const top = part(card, 'div', 'card-top')
  const location = part(top, 'span', 'card-location')
  location.append(groupButton(r.cells[groupIndex]), prefectureBadge(r.cells[prefIndex]))
  field(top, 4)
  const venue = r.el.cells[venueIndex].querySelector('.venue-links').cloneNode(true)
  venue.querySelector('.theater').classList.replace('theater', 'card-theater')
  part(card, 'h2').append(venue)
  const meta = part(card, 'div', 'card-meta')
  const room = part(meta, 'div', 'room-links')
  field(room, 3, 'スクリーン')
  const roomLinks = r.el.cells[3].querySelectorAll('.seatmap,.review-link')
  for (const link of roomLinks)room.append(link.cloneNode(true))
  field(meta, 5, '座席数')
  field(card, 6, '正面スクリーン比率')
  const compat = r.el.cells[6].querySelector('.compat')
  if (compat) card.append(compat.cloneNode(true))
  else part(card, 'div', 'compat')
  field(card, 7, '正面スクリーンサイズ')
  if (r.cells[8] !== '-') for (const i of [8, 9, 10])field(card, i, headers[i], 'card-side')
  field(card, audioIndex, '音響')
  if (isDolby(r.cells[4]) || r.cells[4] === 'IMAX')field(card, videoIndex, headers[videoIndex], 'card-dolby')
  if (is4D(r.cells[4])) {
    const effects = part(card, 'div', 'card-effects')
    part(effects, 'h3', '', r.cells[4] + 'の演出')
    const list = part(effects, 'div', 'effects-grid')
    for (const [i, name] of effectColumns) if (r.cells[i] !== '-')field(list, i, name)
  }
  if (!['-', '—', ''].includes(r.cells[notesIndex])) {
    const note = part(card, 'details')
    part(note, 'summary', '', '備考')
    field(note, notesIndex)
  }
  return card
}
// 単体版は全行を維持し、Nuxt版だけ表示件数を段階的に増やす。
const pageSize = Number(viewGrid.dataset.pageSize) || Infinity
const paging = { limit: pageSize, observer: undefined }

/** レイアウトに合わせて末尾を監視し、次のまとまりを表示する。 */
function observeEnd () {
  const isCards = viewGrid.dataset.layout === 'cards'
  const last = (isCards ? $('cards') : body).lastElementChild
  if (!last || last.hidden) return
  const next = new globalThis.IntersectionObserver(entries => {
    if (paging.observer !== next || entries.every(entry => !entry.isIntersecting)) return
    const start = paging.limit
    paging.limit += pageSize
    syncRows(start)
  }, { root: isCards ? undefined : viewGrid, rootMargin: '0px 0px 480px' })
  paging.observer = next
  next.observe(last)
}
lifetime.signal.addEventListener('abort', () => {
  paging.observer?.disconnect()
  hideTip()
  for (const el of tips.values())el.remove()
})

/**
 * 絞り込み、並び順、表示形式を共通の行データから反映する。
 * @param {number} [start] - 既に描画している件数。追加時は既存の行とフォーカスを維持する。
 */
function syncRows (start = 0) {
  paging.observer?.disconnect()
  paging.observer = undefined
  const matches = displayRows.filter(r => !r.el.hidden)
  const visible = matches.slice(start, paging.limit)
  for (const r of visible)prepareRow(r)
  const isCards = viewGrid.dataset.layout === 'cards'
  const cards = $('cards')
  if (!start) {
    cards.replaceChildren()
    if (deferred)body.replaceChildren()
  }
  for (const r of visible) {
    if (isCards) {
      r.card ??= makeCard(r)
      cards.append(r.card)
    } else if (deferred)body.append(r.el)
  }
  if (matches.length > paging.limit)observeEnd()
}
/**
 * 画面幅とユーザーの選択からリストとカードを切り替える。
 * @param {boolean} [isInitial] - 初回表示か
 */
function applyLayout (isInitial = false) {
  const layout = savedLayout || (compactScreen.matches ? 'cards' : 'table')
  if (!isInitial && viewGrid.dataset.layout === layout) return
  closePanel(false); viewGrid.dataset.layout = layout
  $('quick-filters').hidden = layout !== 'cards'
  viewGrid.tabIndex = layout === 'table' ? 0 : -1
  for (const b of document.querySelectorAll('#layout-switch button')) {
    const isOn = b.dataset.layout === layout
    b.classList.toggle('active', isOn); b.setAttribute('aria-pressed', String(isOn))
  }
  if (isInitial) return
  syncRows()
}
for (const b of document.querySelectorAll('#layout-switch button')) {
  b.addEventListener('click', () => {
    savedLayout = b.dataset.layout
    try { localStorage.setItem('screenx-layout', savedLayout) } catch {}
    applyLayout()
  })
}
compactScreen.addEventListener('change', () => { if (!savedLayout && viewGrid.isConnected)applyLayout() }, { signal: lifetime.signal })
const state = new Map(); const buttons = new Map(); const options = new Map()
let current; let draft; let panelOptions; let initialDraft
/**
 * フィルターを操作するボタンを作る。
 * @param {string} [text] - 表示テキスト
 * @param {(event: globalThis.MouseEvent) => void} run - クリック時の処理
 * @returns {globalThis.HTMLButtonElement} 操作ボタン
 */
function button (text, run) { const b = document.createElement('button'); b.textContent = text; b.addEventListener('click', run); return b }
/**
 * 音響のように複数選べる値を分割する。
 * @param {object} r - 表示するスクリーンの行
 * @param {number} i - 列番号
 * @returns {string[]} 行が持つ選択肢
 */
function choices (r, i) { return i === audioIndex ? r.cells[i].split('／') : [r.cells[i]] }
/**
 * 現在の上映方式の表示対象か調べる。
 * @param {object} r - 表示するスクリーンの行
 * @returns {boolean} 対象のスクリーンなら真
 */
function isInMode (r) {
  const mode = viewGrid.dataset.mode; const format = r.cells[4]
  if (mode === 'sx') return format === 'ScreenX' || format === 'ULTRA 4DX'
  if (mode === 'fx') return is4D(format)
  if (mode === 'imax') return format === 'IMAX'
  if (mode === 'dolby') return isDolby(format)
  return true
}
/**
 * 検索語と選択中のフィルターを照合する。
 * @param {object} r - 表示するスクリーンの行
 * @param {number} [exclude] - 集計から除く列番号
 * @returns {boolean} すべての条件に一致すれば真
 */
function isMatch (r, exclude) {
  return isInMode(r) ? r.text.includes(norm(q.value)) && fields.every(([i]) => i === exclude || !state.has(i) || choices(r, i).some(v => state.get(i).has(v))) : false
}
const unknownRatio = $('unknown-ratio')
unknownRatio.addEventListener('click', () => {
  const values = new Set(state.get(6))
  if (values.has('未確認'))values.delete('未確認'); else values.add('未確認')
  if (values.size === options.get(6).length)state.delete(6)
  else state.set(6, values)
  update()
  if (unknownRatio.hidden)($('quick-filters').hidden ? headerButtons : buttons).get(6).focus()
})
/** 表示中の4D方式に合わせて演出の列を切り替える。 */
function updateEffectColumns () {
  const selected = state.get(4)
  const mx = !selected || selected.has('MX4D')
  const cj = !selected || selected.has('4DX') || selected.has('ULTRA 4DX')
  const family = mx ? 'mx' : 'cj'
  viewGrid.dataset.family = mx === cj ? 'both' : family
  for (const [i, name] of effectColumns) {
    const active = (mx && Object.hasOwn(mxNames, name)) || cj
    buttons.get(i).hidden = !active && !state.has(i)
  }
}
/** 現在の条件に合う行を表示し、館数とスクリーン数を集計する。 */
function update () {
  paging.limit = pageSize
  if (deferred)viewGrid.scrollTop = 0
  if (viewGrid.dataset.mode === 'fx')updateEffectColumns()
  const sites = new Set(); const screens = new Set(); let visibleRows = 0
  for (const r of rows) {
    r.el.hidden = !isMatch(r)
    if (r.el.hidden) {
      continue
    }

    visibleRows++; sites.add(r.cells[venueIndex]); screens.add(r.screenId)
  }
  const n = screens.size
  $('count').hidden = visibleRows === rows.length
  $('count').textContent = sites.size + '館・' + n + 'スクリーン'; $('empty').hidden = n !== 0; syncRows()
  const ratios = state.get(6)
  const unknownCount = ratios?.size ? rows.filter(r => r.cells[6] === '未確認' && isMatch(r, 6)).length : 0
  const included = ratios?.has('未確認')
  unknownRatio.hidden = !unknownCount || (included && ratios.size === 1)
  unknownRatio.textContent = '正面比率が未確認の' + unknownCount + '件' + (included ? 'を除く' : 'も表示')
  $('chips').replaceChildren()
  for (const [i, name] of fields) {
    const b = buttons.get(i); const set = state.get(i); b.classList.toggle('active', !!set); b.textContent = name + (set ? ' (' + set.size + ')' : '')
    const head = headerButtons.get(i)
    head.classList.toggle('is-filtered', !!set)
    const description = name + 'で絞り込み' + (set ? '（' + set.size + '件選択中）' : '')
    head.setAttribute('aria-label', description); head.title = description
    if (!set) continue
    const vals = [...set]
    const extra = vals.length > 3 ? ' ほか' + (vals.length - 3) + '件' : ''
    const msg = vals.length > 0 ? vals.slice(0, 3).map(v => effectLabel(i, v)).join('、') + extra : '選択なし'
    const chip = button(name + '\u{3000}' + msg + ' ×', () => { state.delete(i); update() }); chip.title = vals.join('、') + ' ／ 条件を解除'; $('chips').append(chip)
  }
}
/**
 * 表示対象と選択済みの条件からフィルター候補を作る。
 * @param {number} i - 列番号
 * @returns {string[]} 表示する候補
 */
function filterOptions (i) {
  if (i !== 6 && i !== videoIndex && viewGrid.dataset.mode === 'base') return options.get(i)
  const scope = rows.filter(r => isInMode(r) && ((i !== 6 && i !== videoIndex && !isEffect(i)) ||
  !state.get(4)?.size || state.get(4).has(r.cells[4])))
  const available = new Set(scope.flatMap(r => choices(r, i)))
  return options.get(i).filter(v => available.has(v) || state.get(i)?.has(v))
}
const vista = 'ビスタ（FLAT）'; const scopeLabel = 'シネスコ'
let filmShape
/**
 * 比率の名称または幅と高さの表記を数値に変換する。
 * @param {string} v - 候補の値
 * @returns {number|undefined} 幅を高さで割った値。判定できない場合は未定義
 */
function screenRatio (v) {
  if (v === vista) return 1.85
  if (v === scopeLabel) return 2.39
  const parts = v.split(':').map(Number)
  return parts.length === 2 && parts.every(x => Number.isFinite(x) && x > 0) ? parts[0] / parts[1] : undefined
}

/**
 * 比率ごとにラベルと縮尺図を作る。
 * @param {string} value - 項目の値
 * @returns {globalThis.Node} 比率図または元のテキスト
 */
function ratioFigures (value) {
  const parts = value.split('／')
  const ratios = parts.map(value => screenRatio(value))
  if (ratios.some(r => !r)) return document.createTextNode(value)
  const figures = document.createElement('span')
  figures.className = 'ratio-figures'
  parts.forEach((label, i) => {
    if (i) {
      const divider = document.createElement('span')
      divider.className = 'ratio-divider'; divider.textContent = '／'; figures.append(divider)
    }
    const line = document.createElement('span'); const shape = document.createElement('span')
    line.className = 'ratio-line'; shape.className = 'ratio-figure'
    shape.setAttribute('aria-hidden', 'true')
    shape.style.setProperty('--aspect', ratios[i])
    line.append(shape, label); figures.append(line)
  })
  return figures
}
const compareFilm = $('compareFilm'); const closestFirst = $('closestFirst')
addRatioOptions(compareFilm)
compareFilm.value = ''
let displayRows = rows
/**
 * 作品とスクリーンの重なりを描く。
 * @param {number} f - 作品の比率
 * @param {number} s - 正面スクリーンの比率
 * @param {boolean} isFill - スクリーン全体を使うか
 * @returns {string} 重ね合わせた図のSVG
 */
function projectionIcon (f, s, isFill) {
  const w = 26; const h = w / s
  const iw = isFill ? Math.max(w, h * f) : Math.min(w, h * f)
  const ih = iw / f
  const scale = Math.min(1, 26 / iw, 20 / ih)
  const full = ratioBox(w, h, isFill ? 'var(--fit-bar)' : '#0d1924')
  const film = ratioBox(iw, ih, isFill ? 'var(--fit-clip)' : 'var(--fit-bar)')
  return '<svg viewBox="0 0 28 22" aria-hidden="true"><g transform="translate(14 11) scale(' + scale + ') translate(-14 -11)">' + (isFill ? film + full : full + film) + '</g></svg>'
}
/**
 * 上映時の余白率とカット率を比率別に示す。
 * @param {number[]} screen - 正面スクリーンの各比率
 * @param {number} film - 作品の比率
 * @returns {string} 相性欄のHTML
 */
function projectionStats (screen, film) {
  if (!film) return ''
  if (screen.length === 0) return '<div class="compat-item unknown">比率不明のため計算できません</div>'
  return screen.map(s => {
    const label = screen.length > 1 ? '<span class="ratio-name">' + s.toFixed(2) + ':1 の場合</span>' : ''
    const diff = unusedArea(s, film)
    if (!diff) return '<div class="compat-item exact">' + label + '<span class="projection-stat">比率一致<b>黒帯・カット 0%</b></span></div>'
    const pct = ratioPercent(diff)
    const line = fill => {
      const isNarrower = film < s
      const axis = isNarrower === fill ? '上下' : '左右'
      const title = axis + (fill ? 'カット' : 'に黒帯')
      return '<span class="projection-stat" title="' + (fill ? '正面いっぱいに映した場合のカット率' : '作品全体を映した場合の黒帯率') + '">' + projectionIcon(film, s, fill) + title + '<b>' + pct + '</b></span>'
    }
    return '<div class="compat-item">' + label + line(false) + line(true) + '</div>'
  }).join('')
}
/**
 * 遅れて表示される行にも、現在選択中の作品比率を反映する。
 * @param {object} r - 比較結果を持つ行
 */
function renderCompatibility (r) {
  const cell = r.el.cells[6]
  let detail = cell.querySelector('.compat')
  if (!detail) { detail = document.createElement('div'); detail.className = 'compat'; cell.append(detail) }
  detail.innerHTML = r.compatibility
  if (r.card)r.card.querySelector('.compat').innerHTML = r.compatibility
}

/** 選択した作品との相性を計算し、一覧とカードの順序を更新する。 */
function updateCompatibility () {
  const f = Number(compareFilm.value)
  viewGrid.classList.toggle('show-film', !!f)
  if (f)viewGrid.style.setProperty('--film', f)
  else viewGrid.style.removeProperty('--film')
  compareFilm.options[0].textContent = f ? '相性を表示しない' : '作品の比率を選択'
  if (!f)closestFirst.checked = false
  closestFirst.parentElement.hidden = !f
  $('compat-info').hidden = !f
  $('compatFilmName').textContent = compareFilm.selectedOptions[0].textContent
  const resultByRatio = new Map()
  for (const r of rows) {
    const key = r.cells[6]
    if (!resultByRatio.has(key)) {
      const ratios = key.split('／').map(value => screenRatio(value)).filter(Boolean)
      const markup = projectionStats(ratios, f)
      const diff = f && ratios.length > 0 ? Math.min(...ratios.map(s => unusedArea(s, f))) : Infinity
      resultByRatio.set(key, { markup, diff })
    }
    const result = resultByRatio.get(key)
    r.difference = result.diff
    r.compatibility = result.markup
    if (r.prepared)renderCompatibility(r)
  }
  const sorted = closestFirst.checked ? rows.toSorted((a, b) => a.difference === b.difference ? 0 : a.difference - b.difference) : rows
  if (!deferred && sorted.some((r, i) => displayRows[i] !== r))viewGrid.querySelector('tbody').replaceChildren(...sorted.map(r => r.el))
  displayRows = sorted
  syncRows()
  viewGrid.scrollTop = 0
}
compareFilm.addEventListener('change', () => {
  if (compareFilm.value && $('filmRatio')) {
    $('filmRatio').value = compareFilm.value
    $('filmRatio').dispatchEvent(new Event('change'))
  }
  updateCompatibility()
})
closestFirst.addEventListener('change', updateCompatibility)
$('filmRatio')?.addEventListener('change', () => {
  if (!compareFilm.value || compareFilm.value === $('filmRatio').value) {
    return
  }

  compareFilm.value = $('filmRatio').value
  updateCompatibility()
})
$('compare-list')?.addEventListener('click', () => {
  compareFilm.value = $('filmRatio').value
  updateCompatibility()
  compareFilm.focus({ preventScroll: true })
  $('result-bar').scrollIntoView({ block: 'start' })
})
// 一括選択の候補はビスタ（1.85）とシネスコ（2.39）の2種類。
/**
 * ビスタとシネスコのうち余白が少ない側を判定し、同率なら両方に含める。
 * @param {string} v - 候補の値
 * @param {number} shape - 一括選択の基準となる比率
 * @returns {boolean} 一括選択に含める場合は真
 */
function isFilmMatch (v, shape) {
  const ratio = screenRatio(v)
  if (!ratio) return false
  return unusedArea(ratio, shape) <= unusedArea(ratio, shape < 2 ? 2.39 : 1.85) + 1e-10
}
/**
 * 作品の比率に対して余白が生じる位置と割合を説明する。
 * @param {string} v - 候補の値
 * @returns {string} 比率の補足文
 */
function ratioNote (v) {
  const ratio = screenRatio(v)
  if (!filmShape || !ratio || v === vista || v === scopeLabel) return ''
  if (ratio === filmShape) return '作品と同じ比率'
  return (ratio > filmShape ? '左右' : '上下') + 'に各約' + (50 * unusedArea(ratio, filmShape)).toFixed(1) + '％の余白'
}
/**
 * 作品の比率に合うフィルター候補を一括選択する。
 * @param {number} shape - 一括選択の基準となる比率
 */
function pickFilm (shape) {
  filmShape = shape
  draft = new Set(panelOptions.filter(v => isFilmMatch(v, shape)))
  find.value = ''
  $('ratio-help').textContent = (shape < 2 ? 'ビスタ作品（1.85:1）' : 'シネスコ作品（2.39:1）') + 'の上映を想定。' + (panelOptions.some(v => v.includes(':')) ? '中間の比率は作品全体を映したときに余白が少ないほうに含めます。' : '') + '選択を調整して「適用」を押してください。'
  render(); $('list').scrollTop = 0; position()
}
for (const b of $('film-choices').querySelectorAll('button'))b.addEventListener('click', () => pickFilm(Number(b.dataset.shape)))
/**
 * 候補内の検索語に一致する項目を抽出する。
 * @returns {string[]} 表示中の候補
 */
function visible () { return panelOptions.filter(x => norm(x).includes(norm(find.value))) }
/** 選択数と候補の総数を表示する。 */
function summary () { $('selected').textContent = draft.size + ' / ' + panelOptions.length + ' 選択' }
/** フィルター候補ごとに該当件数を数え、チェックボックスを描画する。 */
function render () {
  const list = $('list'); list.replaceChildren(); const counts = new Map()
  for (const r of rows) {
    if (isMatch(r, current)) {
      for (const v of choices(r, current)) {
        if (!counts.has(v))counts.set(v, new Set())
        counts.get(v).add(r.screenId)
      }
    }
  }
  for (const v of visible()) {
    const l = document.createElement('label'); const box = document.createElement('input'); const num = document.createElement('span')
    box.type = 'checkbox'; box.checked = draft.has(v); box.addEventListener('change', () => { if (box.checked) { draft.add(v) } else { draft.delete(v) } summary() })
    num.textContent = (counts.get(v)?.size || 0) + 'スクリーン'; l.append(box, statusLabel(current, v), num)
    if (current === 6 && ratioNote(v)) { const desc = document.createElement('small'); desc.textContent = ratioNote(v); l.append(desc) }
    list.append(l)
  }
  if (list.children.length === 0)list.textContent = '候補がありません'
  $('all').textContent = find.value ? '検索結果を全選択' : '全選択'; $('clear').textContent = find.value ? '検索結果をクリア' : 'クリア'; summary()
}
const headerButtons = new Map()
let panelTrigger; let panelAbove
const funnelIcon = '<svg class="funnel" width="17" height="17" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M2.4 4h15.2L12 10.6v4.7l-4 1.9v-6.6Z"/></svg>'
/**
 * 列見出しとカード用の両方に絞り込み操作を登録する。
 * @param {number} i - 列番号
 * @param {string} name - 表示名
 */
function addFilters (i, name) {
  const toolbar = button(name, () => openPanel(i, name, toolbar))
  toolbar.className = 'filter'
  buttons.set(i, toolbar)
  $(isEffect(i) ? 'fx-filters' : 'field-filters').append(toolbar)
  const th = document.querySelector('thead tr').cells[i]; const hint = th.querySelector('.hint-key')
  th.scope = 'col'; th.classList.add('filterable')
  const group = document.createElement('span'); group.className = 'col-actions'
  const header = button('', () => openPanel(i, name, header))
  header.className = 'filter column-filter'
  if (hint)hint.remove()
  header.append(...th.childNodes)
  header.insertAdjacentHTML('beforeend', funnelIcon)
  headerButtons.set(i, header); group.append(header)
  if (hint)group.append(hint)
  th.append(group)
  for (const b of [header, toolbar]) {
    b.type = 'button'; b.setAttribute('aria-controls', 'panel'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false')
  }
}
/**
 * フィルターを閉じ、一時的な選択状態を破棄する。
 * @param {boolean} [shouldRestore] - 操作元にフォーカスを戻すか
 */
function closePanel (shouldRestore = true) {
  if (current === undefined) return
  const trigger = panelTrigger
  trigger.setAttribute('aria-expanded', 'false')
  panel.hidden = true; current = undefined; panelTrigger = undefined; panelAbove = undefined
  if (shouldRestore)trigger.focus({ preventScroll: true })
}
/** ボタン周辺の空き領域に合わせてフィルターの位置と高さを決める。 */
function position () {
  if (current === undefined) return
  const viewport = window.visualViewport; const top = viewport?.offsetTop || 0; const left = viewport?.offsetLeft || 0
  const width = viewport?.width || document.documentElement.clientWidth; const height = viewport?.height || globalThis.innerHeight
  const r = panelTrigger.getBoundingClientRect()
  const pad = 8; const gap = 6
  panel.style.maxWidth = Math.max(0, width - 2 * pad) + 'px'
  panel.style.maxHeight = ''
  const maxHeight = Math.min(Number(globalThis.getComputedStyle(panel).maxHeight.replace(/px$/, '')) || height, height - pad * 2)
  const below = top + height - r.bottom - gap - pad; const above = r.top - top - pad - gap
  if (panelAbove === undefined || (panelAbove ? above : below) < Math.min(260, panel.offsetHeight)) {
    panelAbove = below < Math.min(maxHeight, panel.offsetHeight) && above > below
  }
  const up = panelAbove
  const free = up ? above : below
  const minimum = current === 6 ? 355 : 268
  const available = free >= Math.min(panel.offsetHeight, minimum) ? Math.min(free, maxHeight) : maxHeight
  panel.style.maxHeight = available + 'px'
  let x = r.left
  if (x + panel.offsetWidth > left + width - pad)x = r.right - panel.offsetWidth
  panel.style.left = Math.max(left + pad, Math.min(x, left + width - panel.offsetWidth - pad)) + 'px'
  const y = up ? r.top - panel.offsetHeight - gap : r.bottom + gap
  panel.style.top = Math.max(top + pad, Math.min(y, top + height - panel.offsetHeight - pad)) + 'px'
}
/**
 * 現在の選択をコピーしてフィルターを開く。
 * @param {number} i - 列番号
 * @param {string} name - 表示名
 * @param {globalThis.HTMLElement} [trigger] - 操作元のボタン
 */
function openPanel (i, name, trigger = buttons.get(i)) {
  const isSame = panelTrigger === trigger; closePanel(false); hideTip(); if (isSame) return
  current = i; panelTrigger = trigger; trigger.setAttribute('aria-expanded', 'true'); panelOptions = filterOptions(i)
  draft = new Set(panelOptions.filter(v => !state.has(i) || state.get(i).has(v)))
  initialDraft = new Set(draft)
  filmShape = undefined
  panel.classList.toggle('ratio-menu', i === 6)
  $('film-choices').hidden = i !== 6
  $('remove-filter').hidden = !state.has(i)
  $('ratio-help').textContent = '作品の比率に合わせて一括選択できます。' + (panelOptions.includes('2.10:1') ? '中間の比率は余白が少ないほうに含めます。未確認は手動で追加できます。' : 'ビスタは1.85:1、シネスコは2.39:1が目安です。')
  $('title').textContent = name; find.value = ''; panel.hidden = false; render(); panel.scrollTop = 0; $('list').scrollTop = 0; position();
  (globalThis.matchMedia('(pointer:coarse)').matches ? panel : find).focus({ preventScroll: true })
}
for (const [i, name] of fields) {
  const opts = [...new Set(rows.flatMap(r => choices(r, i)))]
  if (isEffect(i) && opts.includes('-'))opts.push(...opts.splice(opts.indexOf('-'), 1))
  if (i === venueIndex || i === groupIndex)opts.sort((a, b) => a.localeCompare(b, 'ja'))
  if (i === videoIndex) {
    const order = definitions[videoIndex][1].map(([label]) => label).concat('-')
    opts.sort((a, b) => order.indexOf(a) - order.indexOf(b))
  }
  options.set(i, opts); addFilters(i, name)
}
$('remove-filter').addEventListener('click', () => { state.delete(current); closePanel(); update() })
viewGrid.addEventListener('scroll', () => {
  if (current === undefined || !panelTrigger.classList.contains('column-filter')) return
  const r = panelTrigger.getBoundingClientRect(); const box = viewGrid.getBoundingClientRect()
  const start = current > venueIndex ? document.querySelector('thead tr').cells[venueIndex].getBoundingClientRect().right : box.left
  if (r.right <= start || r.left >= box.right)closePanel(false); else position()
}, { passive: true })
window.addEventListener('scroll', () => {
  if (current === undefined) return
  const r = panelTrigger.getBoundingClientRect()
  if (r.bottom < 0 || r.top > globalThis.innerHeight)closePanel(false); else position()
}, { passive: true, signal: lifetime.signal })
window.visualViewport?.addEventListener('resize', position, { signal: lifetime.signal })
window.visualViewport?.addEventListener('scroll', position, { signal: lifetime.signal })
$('all').addEventListener('click', () => { visible().forEach(v => draft.add(v)); render() })
$('clear').addEventListener('click', () => { visible().forEach(v => draft.delete(v)); render() })
$('apply').addEventListener('click', () => {
  const isChanged = draft.size !== initialDraft.size || [...draft].some(v => !initialDraft.has(v))
  if (isChanged) {
    if (draft.size === panelOptions.length)state.delete(current)
    else state.set(current, draft)
  }
  closePanel(); update()
})
$('cancel').addEventListener('click', () => closePanel()); $('reset').addEventListener('click', () => { closePanel(false); state.clear(); q.value = ''; compareFilm.value = ''; updateCompatibility(); update() })
/**
 * 上映方式に合わせて表示する列とフィルターを切り替える。
 * @param {string} mode - 表示する上映方式の区分
 */
function setView (mode) {
  closePanel(false); viewGrid.dataset.mode = mode
  $('dolby-help').hidden = mode !== 'dolby'
  $('imax-help').hidden = mode !== 'imax'
  buttons.get(videoIndex).hidden = mode !== 'imax'
  $('fx-filters').hidden = mode !== 'fx'
  $('fx-help').hidden = mode !== 'fx'
  for (const btn of document.querySelectorAll('[data-view]')) {
    const isOn = btn.dataset.view === mode; btn.classList.toggle('active', isOn); btn.setAttribute('aria-pressed', String(isOn))
  }

  buttons.get(audioIndex).hidden = mode === 'dolby'
  for (const i of [8, 9, 10])buttons.get(i).hidden = mode !== 'sx'
  viewGrid.scrollLeft = 0; viewGrid.scrollTop = 0; update()
}
document.querySelectorAll('[data-view]').forEach(b => { b.addEventListener('click', () => setView(b.dataset.view)) })
q.addEventListener('input', update); find.addEventListener('input', () => { render(); $('list').scrollTop = 0; position() })
document.addEventListener('keydown', e => {
  if (current === undefined || e.key !== 'Escape' || e.isComposing) {
    return
  }

  e.preventDefault(); closePanel()
}, { signal: lifetime.signal })
panel.addEventListener('focusout', e => {
  if (current !== undefined && e.relatedTarget && !panel.contains(e.relatedTarget) && !e.relatedTarget.closest('.filter'))closePanel(false)
})
document.addEventListener('click', e => { if (!panel.contains(e.target) && !e.target.closest('.filter'))closePanel(false) }, { signal: lifetime.signal })
window.addEventListener('resize', position, { signal: lifetime.signal }); applyLayout(true); setView('base')
