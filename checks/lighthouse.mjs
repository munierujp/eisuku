import { once } from 'node:events';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const files = new Map([
  ['/', 'text/html; charset=utf-8'],
  ['/favicon.ico', 'image/x-icon'],
  ['/favicon.svg', 'image/svg+xml'],
  ['/apple-touch-icon.png', 'image/png'],
  ['/icon-32.png', 'image/png'],
  ['/eisuku-ogp.png', 'image/png'],
]);

const server = createServer((request, response) => {
  const path = request.url.split('?', 1)[0];
  const type = files.get(path);
  if (!type) {
    response.writeHead(404).end();
    return;
  }
  const file = path === '/' ? '/index.html' : path;
  response.writeHead(200, { 'Content-Type': type });
  response.end(readFileSync('build/site' + file));
});

async function measure (url, mode, config) {
  const chrome = await launch({
    chromePath: process.env.CHROME_BIN || process.env.CHROME_PATH,
    chromeFlags: ['--headless', '--disable-background-networking'],
  });
  try {
    const result = await lighthouse(url, {
      port: chrome.port,
      output: 'html',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    }, config);
    if (!result?.lhr || result.lhr.runtimeError) {
      throw new Error(result?.lhr?.runtimeError?.message || 'Lighthouse で計測できませんでした');
    }
    const report = `build/lighthouse-${mode}.html`;
    writeFileSync(report, result.report);
    console.log(report);
    for (const category of Object.values(result.lhr.categories)) {
      console.log(category.id, Math.round(category.score * 100));
    }
  } finally {
    await chrome.kill();
  }
}

server.listen(0, '127.0.0.1');
try {
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}/`;
  await measure(url, 'mobile');
  await measure(url, 'desktop', desktopConfig);
} finally {
  server.close();
}
