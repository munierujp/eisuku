import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fieldDates, parseCsv } from './src/data.mjs';
import { escapeHtml, formats, inlineJson, publishFiles, renderRow, seatIcon } from './src/render.mjs';
import { siteZip } from './src/zip.mjs';

const root = import.meta.dirname;
const read = name => readFileSync(join(root, name), 'utf8');
const asset = name => readFileSync(join(root, 'assets', name));
const csv = name => parseCsv(read('data/' + name), name);
const json = name => JSON.parse(read('data/' + name));

function groupIcons() {
  const signatures = [
    ['\x00\x00\x01\x00', 'x-icon'], ['\x89PNG', 'png'], ['\xff\xd8', 'jpeg'],
    ['<?xml', 'svg+xml'], ['<svg', 'svg+xml'],
  ];
  const icons = {};
  for (const [name, key] of Object.entries(json('groups.json'))) {
    assert(/^[a-z0-9_-]+$/i.test(key), name);
    const data = asset(`groups/${key}.icon`);
    const start = data.toString('latin1', 0, 5);
    const match = signatures.find(([prefix]) => start.startsWith(prefix));
    assert(match, `ロゴの形式が不明です ${name}`);
    icons[name] = `data:image/${match[1]};base64,${data.toString('base64')}`;
  }
  return icons;
}

export function build(output = join(root, 'build')) {
  const screens = csv('screens.csv');
  const sources = new Map(Object.entries(json('sources.json')));
  const dates = fieldDates(csv('dates.csv'));
  assert(dates.latest, '最終確認日がありません');
  const [year, month, day] = dates.latest.split('-').map(Number);
  const columns = Object.keys(screens[0]);
  const start = columns.indexOf('正面スクリーン比率');
  assert(start >= 0 && columns.indexOf('雨') > start && columns.indexOf('音響') > columns.indexOf('雨'));
  const headers = ['グループ', '劇場', '都道府県', 'スクリーン', '上映方式', '座席数', ...columns.slice(start)];
  const effects = headers.slice(headers.indexOf('雨'), headers.indexOf('音響'));
  const icons = groupIcons();
  const counts = new Map();
  const rows = screens.map(row => {
    const key = row.劇場 + '|' + row.スクリーン;
    assert(sources.has(key) && Object.hasOwn(icons, row.グループ), `重複、出典またはロゴの不足 ${key}`);
    const meta = sources.get(key);
    sources.delete(key);
    counts.set(row.上映方式, (counts.get(row.上映方式) ?? 0) + 1);
    return renderRow(row, meta, dates.forScreen(row, headers), headers);
  });
  dates.checkRemaining();
  assert.equal(sources.size, 0, `一覧に対応しない出典があります ${sources.keys().next().value}`);

  const values = {
    GROUP_ICON_DATA: inlineJson(icons),
    SEAT_OFFICIAL_ICON: seatIcon,
    CINEFAVICON: asset('cinefav.png').toString('base64'),
    STILLDATA: asset('landscape.jpg').toString('base64'),
    EIGA_FAVICON: asset('eiga.ico').toString('base64'),
    FXHEAD: effects.map(name => `<th>${escapeHtml(name)}</th>`).join(''),
    ROWSHERE: rows.join('\n'),
    FORMAT_TOTALS: [...formats.keys()].filter(name => counts.has(name))
      .map(name => `<div><dt>${name}</dt><dd>${counts.get(name)}</dd></div>`).join('\n'),
    VENUECOUNT: new Set(screens.map(row => row.劇場)).size,
    SCREENCOUNT: rows.length,
    LASTCHECKISO: dates.latest,
    LASTCHECKDATE: `${year}年${month}月${day}日`,
  };
  const template = read('src/template.html');
  for (const key of Object.keys(values)) assert(template.includes(key), `テンプレートに ${key} がありません`);
  const page = template.replace(new RegExp(Object.keys(values).join('|'), 'g'), key => values[key]);
  const { files, preview } = publishFiles(page, asset);
  const site = join(output, 'site');
  mkdirSync(site, { recursive: true });
  for (const [name, data] of files) writeFileSync(join(site, name), data);
  writeFileSync(join(output, 'screenx.html'), preview);
  writeFileSync(join(output, 'eisuku-site.zip'), siteZip(files));
  return `${values.VENUECOUNT}館・${rows.length}スクリーン  ${join(site, 'index.html')}`;
}

if (import.meta.main) console.log(build());
