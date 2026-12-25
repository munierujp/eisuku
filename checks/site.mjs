import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import { once } from 'node:events'
import { launch } from 'puppeteer-core'
import serve from 'serve-handler'
import { PUBLIC_BASE } from '../src/metadata.mjs'

test('Nuxtの静的出力をChromeで操作する', async t => {
  const server = createServer((req, res) => serve(req, res, { public: '.output/public' }))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  const browser = await launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' })
  t.after(() => browser.close())

  for (const width of [390, 1440]) {
    await t.test(width + 'px', async context => {
      const page = await browser.newPage()
      context.after(() => page.close())
      const errors = []
      page.on('pageerror', error => { errors.push(error.message) })
      page.on('console', message => {
        if (/hydration|mismatch/i.test(message.text())) errors.push(message.text())
      })
      page.on('response', response => {
        if (response.status() >= 400) errors.push(response.url())
      })
      await page.setViewport({ width, height: 820 })
      page.setDefaultTimeout(6000)
      await page.goto(origin, { waitUntil: 'networkidle2' })
      assert.equal(await page.$eval('link[rel="canonical"]', el => el.href), PUBLIC_BASE)
      assert.equal(await page.$eval('meta[property="og:url"]', el => el.content), PUBLIC_BASE)
      assert.equal(await page.$eval('meta[property="og:image"]', el => el.content), PUBLIC_BASE + 'eisuku-ogp.png')
      assert.ok(!await page.$('meta[name="robots"][content*="noindex"]'))
      await page.click('#theme-toggle')
      await page.click('#theme-menu button[value="dark"]')
      await page.waitForSelector('html[data-theme="dark"]')
      await page.click('button[data-view="sx"]')
      await page.type('#q', 'USシネマつくば')
      await page.click('#layout-switch [data-layout="table"]')
      const rows = '#grid tbody tr:not([hidden])'
      assert.equal(await page.$$eval(rows, items => items.length), 1)
      assert.match(await page.$eval(rows, row => row.textContent), /ADMIX/)
      await page.click(rows + ' td:nth-child(7) .proof')
      await page.waitForSelector('#proof-box[open] #proof-date time')
      await page.click('#proof-close')
      await page.click('#layout-switch [data-layout="cards"]')
      assert.match(await page.$eval('#cards article', card => card.textContent), /ADMIX/)
      await page.click('#help-button')
      await page.waitForSelector('#guide[open]')
      await page.keyboard.press('Escape')
      await page.click('nav a[href="/aspect-ratio"]')
      await page.waitForSelector('#sxLandscape[href]')
      assert.match(await page.$eval('#fitResult', el => el.textContent), /22\.6%/)
      assert.match(await page.$eval('#fillResult', el => el.textContent), /22\.6%/)
      await page.click('nav a[href="/"]')
      await page.waitForSelector('#q')
      assert.equal(await page.$eval('#q', el => el.value), 'USシネマつくば')
      await page.goto(origin + '/aspect-ratio/', { waitUntil: 'networkidle2' })
      await page.waitForSelector('#sxLandscape[href]')
      assert.deepEqual(errors, [])
    })
  }
})
