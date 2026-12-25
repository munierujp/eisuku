import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import nodePath from 'node:path'
import { host } from './data.mjs'
import { formats } from './render.mjs'

export const effects = '雨 嵐 風 煙 雪 ミスト 熱風 フラッシュ 香り 泡 顔への噴射 座面 振動 耳・首元 足元 背中'.split(' ')
// 共通演出は館別の記録とCSVに残し、比較画面ではヘルプで説明する。
const commonEffects = new Set(['風', '顔への噴射', '座面', '振動'])
export const comparisonEffects = effects.filter(name => !commonEffects.has(name))
const mxExcluded = new Set(['雨', '嵐', '雪', '熱風', '泡'])
const side = new Set(['sideType', 'sideShape', 'sideAngle'])
const labels = {
  name: 'スクリーン',
  format: '上映方式',
  seats: '座席数',
  ratio: '正面スクリーン比率',
  size: '正面スクリーンサイズ',
  sideType: '側面スクリーン方式',
  sideShape: '側面スクリーン形状',
  sideAngle: '側面スクリーン角度',
  ...Object.fromEntries(effects.map(k => [k, k])),
  audio: '音響',
  projection: '映像方式',
  notes: '備考',
}
const allHeaders = ['グループ', '劇場', '都道府県', ...Object.values(labels)]
export const headers = allHeaders.filter(name => name !== labels.sideShape && !commonEffects.has(name))
export const csvColumns = ['都道府県', '劇場', '公式サイト', 'グループ', 'スクリーン', '上映方式', '座席数',
  '座席表URL', '座席表出典', ...allHeaders.slice(6)]
const dateFields = {
  checkedAt: ['checked', '最終確認日'], researchedAt: ['research', '最終調査日'], recordedAt: ['record', '掲載記録日'],
}
export const unresolved = new Set(['未確認', '共通', '休止情報', 'デジタル（詳細不明）'])
const screenKeys = ['facility', 'seatMap', 'schedule', 'cinefav', 'references', 'excludedSources', 'effects',
  ...Object.keys(labels).filter(k => !effects.includes(k))]

/**
 * 入力に定義外の項目が混ざっていないか調べる。
 * @param {object} object - 確認するデータ
 * @param {string[]} allowed - 許可する項目名
 */
function checkKeys (object, allowed) {
  assert.ok(object && typeof object === 'object' && !Array.isArray(object), 'オブジェクトを指定してください')
  for (const key of Object.keys(object)) assert.ok(allowed.includes(key), `項目名が不正です ${key}`)
}

/**
 * 掲載値の種類に応じて出典や日付の組み合わせを検証する。
 * @param {string} key - 項目のキー
 * @param {object} fact - 掲載値と根拠
 * @returns {string} 日付を格納したキー
 */
function validateFact (key, fact) {
  const label = labels[key]
  checkKeys(fact, ['value', 'sources', 'method', 'description', 'conflicting', ...Object.keys(dateFields)])
  if (key === 'seats') assert.ok(Number.isSafeInteger(fact.value) && fact.value > 0, '座席数は正の整数で指定してください')
  else assert.ok(typeof fact.value === 'string' && fact.value.trim() && fact.value !== '-', `${label} の値が不正です`)
  assert.ok(typeof fact.method === 'string' && fact.method.trim(), `${label} の記録の種類がありません`)
  assert.ok(Array.isArray(fact.sources) && (fact.sources.length || fact.value === '未確認'), `${label} の出典がありません`)
  if (fact.conflicting !== undefined) {
    assert.ok(fact.conflicting === true && fact.value === '未確認' && fact.sources.length >= 2, `${label} の資料相違の指定が不正です`)
  }
  if (fact.description !== undefined) assert.ok(typeof fact.description === 'string' && fact.description.trim(), label)
  if (effects.includes(key)) assert.ok(['あり', 'なし', '未確認', '共通', '休止情報'].includes(fact.value), `${label} の演出が不正です`)
  if (side.has(key)) {
    const allowed = { sideType: ['旧型', '新型'], sideShape: ['長方形', '台形'], sideAngle: ['直角', '鈍角', '鋭角'] }
    assert.ok(fact.value === '未確認' || allowed[key].includes(fact.value), label + ' の値が不正です')
  }
  if (key === 'ratio') assert.ok(/^(シネスコ|ビスタ（FLAT）|未確認|[1-9]\d*(?:\.\d+)?:1)$/.test(fact.value), '正面スクリーン比率が不正です')
  else if (key === 'size') {
    const dimension = String.raw`\d+(?:\.\d+)?(?:〜\d+(?:\.\d+)?|以上)?`
    assert.ok(fact.value === '未確認' || new RegExp(`^約?${dimension}×${dimension}$`).test(fact.value), 'サイズは幅×高さで指定してください')
  }
  const keys = Object.keys(dateFields).filter(k => Object.hasOwn(fact, k))
  assert.equal(keys.length, 1, `${label} の日付は1つだけ指定してください`)
  const dateKey = keys[0]
  const iso = fact[dateKey]
  const date = new Date(iso)
  assert.ok(/^\d{4}-\d\d-\d\d$/.test(iso) && Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === iso, `${label} の日付が不正です ${iso}`)
  assert.ok(dateKey !== 'checkedAt' || !unresolved.has(fact.value), `${label} には調査日か掲載記録日を指定してください`)
  return dateKey
}

/**
 * 上映方式が該当する設備や演出に対応しているか調べる。
 * @param {string} key - 項目のキー
 * @param {string} format - 上映方式
 * @returns {boolean} 記録対象なら真
 */
function isApplicable (key, format) {
  if (side.has(key)) return ['ScreenX', 'ULTRA 4DX'].includes(format)
  if (key === 'projection') return ['IMAX', 'Dolby Cinema', 'Dolby Vision+Atmos'].includes(format)
  if (effects.includes(key)) return format === 'MX4D' ? !mxExcluded.has(key) : ['4DX', 'ULTRA 4DX'].includes(format)
  return true
}

/**
 * スクリーンの掲載内容、出典、確認日を検証し、一覧用にまとめる。
 * @param {object} theater - 劇場のJSONデータ
 * @param {object} screen - 劇場内のスクリーン1件
 * @returns {object} 掲載行、出典情報、日付情報
 */
export function screenRecord (theater, screen) {
  checkKeys(screen, screenKeys)
  checkKeys(screen.effects ?? {}, effects)
  const format = screen.format?.value
  assert.ok(formats.has(format), `上映方式が不正です ${format}`)
  if (format === 'MX4D') assert.ok(Array.isArray(screen.excludedSources) && screen.excludedSources.length > 0, 'MX4Dの非対応演出の出典がありません')
  else assert.ok(!Object.hasOwn(screen, 'excludedSources'), 'excludedSources はMX4D専用です')
  const row = {
    都道府県: theater.prefecture,
    劇場: theater.name,
    公式サイト: theater.url,
    グループ: theater.group,
    座席表URL: screen.seatMap ?? '',
    座席表出典: screen.seatMap ? '劇場公式' : '',
  }
  const { meta, register } = screenSources(theater, screen)
  const { stamps, dates } = collectFacts(screen, row, meta, register)
  return { row, meta, stamps, dates }
}

/**
 * スクリーンの共通資料を先に登録し、個別資料を参照できるようにする。
 * @param {object} theater - 劇場データ
 * @param {object} screen - スクリーンデータ
 * @returns {object} 出典情報と登録関数
 */
function screenSources (theater, screen) {
  const refs = []
  const indices = new Map()
  /**
   * 同じ資料に同じ番号を割り当てる。
   * @param {string} id - 資料の識別子
   * @returns {number} 資料の表示位置
   */
  function register (id) {
    assert.ok(typeof id === 'string' && Object.hasOwn(theater.sources, id), `未定義の出典です ${id}`)
    if (!indices.has(id)) {
      const item = theater.sources[id]
      refs.push(typeof item === 'string' ? [id, item] : [item.label, item.url])
      indices.set(id, refs.length - 1)
    }
    return indices.get(id)
  }
  // スクリーン共通の参考資料と、個別項目だけの出典を区別する。
  assert.ok(Array.isArray(screen.references), 'references に共通の参考資料を指定してください')
  for (const id of screen.references) register(id)
  const meta = { facility: screen.facility, eiga: theater.eiga, refs, common: refs.length, citations: {} }
  for (const key of ['schedule', 'cinefav']) if (Object.hasOwn(screen, key)) meta[key] = screen[key]
  return { meta, register }
}

/**
 * 項目別の出典、日付、補足、資料間の相違を記録する。
 * @param {object} entry - 表示列の番号と掲載値、出典・日付の登録先
 */
function addEvidence (entry) {
  const { meta, key, index, fact, register, stamps, stamp } = entry
  if (key === 'sideShape') {
    meta.shape = { value: fact.value, description: fact.description, citations: fact.sources.map(id => register(id)), stamp }
    return
  }
  if (index === -1) {
    // 比較表に出さない演出も出典を検証する。
    for (const id of fact.sources)register(id)
    return
  }
  meta.citations[index] = fact.sources.map(id => register(id))
  stamps[index] = stamp
  if (fact.description) { meta.descriptions ??= {}; meta.descriptions[index] = fact.description }
  if (!fact.conflicting) {
    return
  }

  meta.conflicts ??= []; meta.conflicts.push(index)
}

/**
 * 各項目を検証し、一覧の行と日付の記録に振り分ける。
 * @param {object} screen - スクリーンデータ
 * @param {object} row - 掲載行
 * @param {object} meta - 出典と補足情報の格納先
 * @param {(id: string) => number} register - 出典の登録関数
 * @returns {object} セル別の日付とCSV用の記録
 */
function collectFacts (screen, row, meta, register) {
  const format = screen.format.value
  const stamps = {}
  const dates = []
  for (const [key, label] of Object.entries(labels)) {
    const fact = effects.includes(key) ? screen.effects?.[key] : screen[key]
    const index = headers.indexOf(label)
    if (!isApplicable(key, format) || (key === 'notes' && (fact === undefined || fact === null))) {
      assert.ok(fact === undefined || (key === 'notes' && fact === null), `${format} に対象外の項目があります ${label}`)
      row[label] = fact === null ? '—' : '-'
      if (format === 'MX4D' && mxExcluded.has(key)) meta.citations[index] = screen.excludedSources.map(id => register(id))
      continue
    }
    assert.ok(fact, `${label} がありません`)
    const dateKey = validateFact(key, fact)
    const [kind, dateLabel] = dateFields[dateKey]
    const iso = fact[dateKey]
    row[label] = String(fact.value)
    addEvidence({ meta, key, index, fact, register, stamps, stamp: [kind, iso] })
    dates.push({
      劇場: row.劇場,
      スクリーン: screen.name.value,
      上映方式: format,
      項目: label,
      掲載内容: row[label],
      最終確認日: '',
      最終調査日: '',
      掲載記録日: '',
      [dateLabel]: iso,
      記録の種類: fact.method,
      公式サイト: row.公式サイト,
    })
  }
  return { stamps, dates }
}

/**
 * 劇場が参照する資料の名称とURLを検証する。
 * @param {object} theater - 劇場データ
 */
function validateSources (theater) {
  for (const [name, ref] of Object.entries(theater.sources)) {
    assert.ok(name.trim(), '出典名が空です')
    if (typeof ref !== 'string') {
      checkKeys(ref, ['label', 'url'])
      assert.ok(ref.label?.trim(), '資料名が空です')
    }
    host(typeof ref === 'string' ? ref : ref.url)
  }
}

/**
 * 都道府県ごとの劇場ファイルを検証し、表示順に並べる。
 * @param {string} root - 劇場ファイルのルートディレクトリ
 * @returns {object[]} スクリーンごとの掲載データ
 */
export function loadTheaters (root) {
  const records = []
  const names = new Set()
  const ids = new Set()
  const paths = readdirSync(root, { recursive: true }).filter(p => p.endsWith('.json'))
  for (const path of paths) {
    try {
      const theater = JSON.parse(readFileSync(nodePath.join(root, path), 'utf8'))
      checkKeys(theater, ['$schema', 'name', 'prefecture', 'group', 'url', 'eiga', 'sources', 'screens'])
      assert.equal(theater.$schema, '../../theater.schema.json', 'スキーマの参照先が不正です')
      const id = path.split(/[\\/]/).at(-1).slice(0, -5)
      assert.ok(!ids.has(id) && /^[a-z0-9-]+$/.test(id), `重複または不正な劇場ID ${id}`)
      ids.add(id)
      assert.ok(!names.has(theater.name) && theater.name?.trim(), '劇場名が重複または空です')
      names.add(theater.name)
      assert.ok(theater.prefecture?.trim() && theater.group?.trim(), '都道府県またはグループが空です')
      host(theater.url)
      host(theater.eiga)
      validateSources(theater)
      assert.ok(Array.isArray(theater.screens) && theater.screens.length > 0, 'スクリーンがありません')
      const rooms = new Set()
      for (const screen of theater.screens) {
        const entry = screenRecord(theater, screen)
        assert.ok(!rooms.has(entry.row.スクリーン), `スクリーンが重複しています ${entry.row.スクリーン}`)
        rooms.add(entry.row.スクリーン)
        records.push({ ...entry, region: path.slice(0, 2) })
      }
    } catch (error) {
      throw new Error(`${path}  ${error.message}`, { cause: error })
    }
  }
  return records.toSorted((a, b) => {
    if (a.region !== b.region) return a.region.localeCompare(b.region)
    if (a.row.劇場 === b.row.劇場) return 0
    return a.row.劇場 < b.row.劇場 ? -1 : 1
  })
}
