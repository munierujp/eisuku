import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadTheaters } from '../src/theaters.mjs'

// 現行版と同じ検証・並び順を使い、一覧に必要な項目だけを配信する。
const root = fileURLToPath(new URL('../data/theaters/', import.meta.url))
const screens = loadTheaters(root).map(({ row }) => ({
  theater: row.劇場,
  url: row.公式サイト,
  group: row.グループ,
  prefecture: row.都道府県,
  room: row.スクリーン,
  format: row.上映方式,
  seats: row.座席数,
  ratio: row.正面スクリーン比率,
  size: row.正面スクリーンサイズ,
  audio: row.音響,
}))

writeFileSync(new URL('app/screens.generated.json', import.meta.url), JSON.stringify(screens))
