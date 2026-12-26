import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import nodePath from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { build } from '../build.mjs'

const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome')

const browserTest = readFileSync(new URL('page.js', import.meta.url), 'utf8')

for (const width of [390, 1440]) {
  test(`単体HTMLで劇場の検索、出典、カード、ヘルプ（${width}px）`, t => {
    const dir = mkdtempSync(nodePath.join(tmpdir(), 'sukuera-chrome-'))
    t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }))
    build(dir)
    const page = nodePath.join(dir, 'screenx.html')
    const html = readFileSync(page, 'utf8')
    writeFileSync(page, html.replace('</html>', () => `<script>${browserTest}</script></html>`))
    const result = execFileSync(chrome, [
      '--headless', '--no-first-run', '--disable-background-networking',
      '--user-data-dir=' + nodePath.join(dir, 'profile'), `--window-size=${width},820`,
      '--dump-dom', pathToFileURL(page).href,
    ], { encoding: 'utf8', timeout: 30000, maxBuffer: 16 * 1024 * 1024 })
    assert.equal(result.match(/<title>(.*?)<\/title>/)?.[1], 'PASS')
  })
}
