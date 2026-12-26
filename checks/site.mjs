import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import test from 'node:test'
import { once } from 'node:events'
import { launch } from 'puppeteer-core'
import serve from 'serve-handler'
import { PUBLIC_BASE, shareImage, description as siteDescription } from '../src/metadata.mjs'

test('公開用ライセンスにクライアントの各バージョンと許諾文、アイコンの表記が揃う', () => {
  for (const page of ['index.html', 'aspect-ratio/index.html']) {
    const html = readFileSync('.output/public/' + page, 'utf8')
    assert.ok(html.includes('<!-- ライセンス /comparison/LICENSE.txt -->'), page)
    assert.ok(!html.includes('href="/comparison/LICENSE.txt"'), page)
  }
  const text = readFileSync('.output/public/comparison/LICENSE.txt', 'utf8')
  for (const name of ['nuxt', '@nuxt/ui', '@vue/runtime-dom', 'tailwindcss']) {
    const dir = 'node_modules/' + name + '/'
    const { version } = JSON.parse(readFileSync(dir + 'package.json', 'utf8'))
    const license = readFileSync(dir + (name === '@nuxt/ui' ? 'LICENSE.md' : 'LICENSE'), 'utf8')
    assert.ok(text.includes(name + '@' + version), name)
    assert.ok(text.includes(license.trim()), name)
  }
  const icons = JSON.parse(readFileSync('node_modules/@iconify-json/lucide/package.json', 'utf8'))
  assert.ok(text.includes('@iconify-json/lucide@' + icons.version))
  assert.ok(text.includes('Lucide Icons and Contributors'))
  assert.ok(text.includes('Cole Bemis'))
  for (const file of ['LICENSE', 'licenses/Lucide.txt']) {
    assert.ok(text.includes(readFileSync(file, 'utf8').trim()))
  }
  assert.doesNotMatch(text, /eslint@|markuplint@|puppeteer-core@/)
})

test('検索向けの案内に公開する2ページの正規URLだけを含める', () => {
  const robots = readFileSync('.output/public/robots.txt', 'utf8')
  assert.ok(robots.includes('Sitemap: ' + PUBLIC_BASE + 'sitemap.xml'))
  assert.doesNotMatch(robots, /^Disallow:[ \t]*\//im)
  const sitemap = readFileSync('.output/public/sitemap.xml', 'utf8')
  const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1])
  assert.equal(urls.length, 2)
  assert.ok(urls.includes(PUBLIC_BASE))
  assert.ok(urls.includes(PUBLIC_BASE + 'aspect-ratio/'))
})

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
      const checkUrl = async path => {
        const expected = new URL(path, PUBLIC_BASE).href
        await page.waitForSelector(`link[rel="canonical"][href="${expected}"]`)
        assert.deepEqual(await page.$$eval('link[rel="canonical"]', links => links.map(el => el.href)), [expected])
        const title = await page.title()
        const description = await page.$eval('meta[name="description"]', el => el.content)
        assert.equal(title, path ? 'アスペクト比を図で比較｜スクエラ' : 'スクエラ')
        assert.equal(await page.$eval('header h1', el => el.textContent.trim()), 'スクエラ')
        assert.match(description, path ? /黒帯/ : /IMAX.*PLF/)
        const checkMeta = async (selector, value) => {
          assert.deepEqual(await page.$$eval(selector, els => els.map(el => el.content)), [value])
        }
        await checkMeta('meta[property="og:url"]', expected)
        await checkMeta('meta[property="og:site_name"]', 'スクエラ')
        await checkMeta('meta[property="og:title"]', title)
        await checkMeta('meta[name="twitter:title"]', title)
        await checkMeta('meta[property="og:description"]', description)
        await checkMeta('meta[name="twitter:description"]', description)
        await checkMeta('meta[name="author"]', 'ムニエル')
        await checkMeta('meta[name="twitter:site"]', '@munieru_jp')
        await checkMeta('meta[name="twitter:creator"]', '@munieru_jp')
        await checkMeta('meta[name="robots"]', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1')
        const schemas = await page.$$eval('script[type="application/ld+json"]', els => els.map(el => JSON.parse(el.textContent)))
        assert.equal(schemas.length, 1)
        const graph = schemas[0]['@graph']
        const site = graph.find(node => node['@type'] === 'WebSite')
        const current = graph.find(node => node['@type'] === 'WebPage')
        assert.equal(site.name, 'スクエラ')
        assert.equal(site.url, PUBLIC_BASE)
        assert.equal(site.description, siteDescription)
        assert.equal(current.name, title)
        assert.equal(current.description, description)
        assert.equal(current.url, expected)
        assert.equal(current.isPartOf['@id'], site['@id'])
      }
      await checkUrl('')
      assert.equal(await page.$eval('.site-footer a[href^="https://github.com/"]', el => el.href), 'https://github.com/munierujp/sukuera')
      assert.equal(await page.$eval('meta[name="twitter:image"]', el => el.content), PUBLIC_BASE + shareImage)
      assert.equal(await page.$eval('meta[property="og:image"]', el => el.content), PUBLIC_BASE + shareImage)
      await page.click('#theme-toggle')
      await page.click('#theme-menu button[value="dark"]')
      await page.waitForSelector('html[data-theme="dark"]')
      const reportParams = async kind => {
        const href = await page.$eval('#report-' + kind, link => link.href)
        const params = new URL(href).searchParams
        assert.equal(params.has('format'), false)
        return Object.fromEntries(params)
      }
      await page.click('#layout-switch [data-layout="table"]')
      await page.click('#request-post')
      await page.waitForSelector('#report-box[open]')
      assert.deepEqual(await reportParams('information'), { template: '02-information.yml' })
      assert.deepEqual(await reportParams('correction'), { template: '01-correction.yml' })
      assert.deepEqual(await reportParams('bug'), { template: '03-bug.yml', page: 'スクリーン一覧（リスト表示）' })
      await page.keyboard.press('Escape')
      await page.click('#grid tbody .proof.needsInfo')
      await page.click('#proof-report')
      const information = await reportParams('information')
      assert.equal(information.template, '02-information.yml')
      assert.ok(information.theater && information.screening_format && information.field && information.screen)
      assert.equal(await page.$eval('#report-options a', link => link.id), 'report-information')
      await page.keyboard.press('Escape')
      await page.click('#proof-close')
      await page.click('button[data-view="sx"]')
      await page.type('#q', 'USシネマつくば')
      await page.click('#layout-switch [data-layout="table"]')
      const rows = '#grid tbody tr:not([hidden])'
      assert.equal(await page.$$eval(rows, items => items.length), 1)
      assert.match(await page.$eval(rows, row => row.textContent), /ADMIX/)
      assert.equal(await page.$eval(rows + ' td:first-child .theater', link => link.textContent), 'USシネマつくば')
      assert.equal(await page.$eval(rows + ' td:nth-child(2)', cell => cell.textContent), 'USシネマ')
      await page.click(rows + ' td:nth-child(7) .proof')
      await page.waitForSelector('#proof-box[open] #proof-date time')
      await page.click('#proof-close')
      await page.click('#layout-switch [data-layout="cards"]')
      assert.match(await page.$eval('#cards article', card => card.textContent), /ADMIX/)
      assert.match(await page.$eval('#cards article .card-location', el => el.textContent), /USシネマ/)
      await page.click('#cards .proof[aria-label*="座席数"]')
      await page.click('#proof-report')
      assert.equal(await page.$eval('#report-options a', link => link.id), 'report-correction')
      assert.deepEqual(await reportParams('bug'), { template: '03-bug.yml', page: 'スクリーン一覧（カード表示）' })
      const correction = await reportParams('correction')
      assert.equal(correction.theater, 'USシネマつくば')
      assert.equal(correction.screening_format, 'ScreenX')
      assert.equal(correction.field, '座席数')
      assert.match(correction.current, /^\d+席$/)
      await page.click('#report-close')
      await page.click('#proof-close')
      await page.click('#help-button')
      await page.waitForSelector('#guide[open]')
      const summary = await page.$eval('meta[name="description"]', el => el.content)
      assert.equal(await page.$eval('#guide section:first-of-type p', el => el.textContent), summary)
      await page.keyboard.press('Escape')
      await page.click('nav a[href="/aspect-ratio"]')
      await page.waitForSelector('#sxLandscape[href]')
      await checkUrl('aspect-ratio/')
      assert.match(await page.$eval('#fitResult', el => el.textContent), /22\.6%/)
      assert.match(await page.$eval('#fillResult', el => el.textContent), /22\.6%/)
      await page.click('nav a[href="/"]')
      await page.waitForSelector('#q')
      await checkUrl('')
      assert.equal(await page.$eval('#q', el => el.value), 'USシネマつくば')
      await page.goto(origin + '/aspect-ratio/', { waitUntil: 'networkidle2' })
      await page.waitForSelector('#sxLandscape[href]')
      await checkUrl('aspect-ratio/')
      await page.click('#help-button')
      await page.click('#guide-report')
      assert.deepEqual(await reportParams('bug'), { template: '03-bug.yml', page: 'アスペクト比を図で比較' })
      await page.keyboard.press('Escape')
      assert.equal(await page.$eval('#guide', dialog => dialog.open), true)
      assert.deepEqual(errors, [])
    })
  }
})
