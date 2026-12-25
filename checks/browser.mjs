import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { build } from '../build.mjs';

const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome');

// テスト用コピーでページ末尾から実行する。公開ファイルには挿入しない。
function checkScreen () {
  const get = selector => document.querySelector(selector);
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  try {
    const layout = value => get(`#layoutSwitch [data-layout="${value}"]`).click();
    const query = get('#q');
    get('#themeToggle').click();
    check(!get('#themeMenu').hidden, 'テーマメニューを開く');
    get('#themeMenu button[value="dark"]').click();
    check(document.documentElement.dataset.theme === 'dark' && get('#themeMenu').hidden, 'ダークテーマ');
    get('#themeToggle').click();
    get('#themeMenu button[value="light"]').click();
    check(document.documentElement.dataset.theme === 'light' && get('#themeMenu').hidden, 'ライトテーマ');
    const fit = get('#fitResult');
    const fill = get('#fillResult');
    check(fit.textContent.includes('左右') && fit.textContent.includes('22.6%'), '左右の余白率');
    check(fill.textContent.includes('上下') && fill.textContent.includes('22.6%'), '上下のカット率');
    const screen = get('#screenRatio');
    screen.value = get('#filmRatio').value;
    screen.dispatchEvent(new Event('change'));
    check([fit, fill].every(el => el.textContent.includes('余白・カットなし')), '同じ比率での比較');
    layout('table');
    get('button[data-view="sx"]').click();
    query.value = 'USシネマつくば';
    query.dispatchEvent(new Event('input', { bubbles: true }));
    const rows = document.querySelectorAll('tbody tr:not([hidden])');
    check(rows.length === 1 && rows[0].textContent.includes('ADMIX'), 'ScreenXでの劇場検索');
    rows[0].cells[6].querySelector('.proof').click();
    check(get('#proofBox').open && get('#proofLinks a') && get('#proofDate time'), '出典と日付');
    get('#proofClose').click();
    layout('cards');
    check(document.querySelectorAll('#cards article').length === 1 && get('#cards').innerText.includes('ADMIX'), 'カードへの切り替え');
    get('#helpButton').click();
    check(get('#guide').open && get('#guide').innerText.includes('最終確認日'), 'ヘルプの本文');
    check(get('#guide').scrollWidth === get('#guide').clientWidth, 'ヘルプの横幅');
    get('#guide form button').click();
    check(!get('#guide').open && query.value === 'USシネマつくば', '検索条件の維持');
    document.title = 'PASS';
  } catch (error) {
    document.title = 'FAIL ' + error.message;
  }
}

for (const width of [390, 1440]) {
  test(`劇場の検索、出典、カード、ヘルプ（${width}px）`, t => {
    const dir = mkdtempSync(join(tmpdir(), 'eisuku-chrome-'));
    t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
    build(dir);
    const page = join(dir, 'site/index.html');
    const html = readFileSync(page, 'utf8');
    writeFileSync(page, html.replace('</html>', () => `<script>document.addEventListener("DOMContentLoaded", ${checkScreen});</script></html>`));
    const result = execFileSync(chrome, [
      '--headless', '--no-first-run', '--disable-background-networking',
      '--user-data-dir=' + join(dir, 'profile'), `--window-size=${width},820`,
      '--dump-dom', pathToFileURL(page).href,
    ], { encoding: 'utf8', timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
    assert.equal(result.match(/<title>(.*?)<\/title>/)?.[1], 'PASS');
  });
}
