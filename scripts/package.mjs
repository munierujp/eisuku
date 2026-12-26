import assert from 'node:assert/strict'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import nodePath from 'node:path'
import { siteZip } from '../src/zip.mjs'

/**
 * Nuxtの静的出力を階層ごとZIPにまとめる。
 * @param {string} root - 静的配信用のディレクトリ
 * @returns {Buffer} 公開用ZIP
 */
export function packageSite (root) {
  const files = new Map()
  const entries = readdirSync(root, { recursive: true, withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const file = nodePath.join(entry.parentPath, entry.name)
    const name = nodePath.relative(root, file).split(nodePath.sep).join('/')
    files.set(name, readFileSync(file))
  }
  assert.ok(files.has('index.html'), '公開用のindex.htmlがありません')
  assert.ok(files.has('comparison/LICENSE.txt'), '公開用のライセンスがありません')
  return siteZip(files)
}

if (import.meta.main) writeFileSync('build/sukuera-site.zip', packageSite('.output/public'))
