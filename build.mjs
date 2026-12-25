import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodeCsv } from './src/data.mjs';
import { loadTheaters, csvColumns, effects, headers } from './src/theaters.mjs';
import { escapeHtml, formats, inlineJson, publishFiles, renderRow, seatIcon } from './src/render.mjs';
import { siteZip } from './src/zip.mjs';

const root = import.meta.dirname;
const read = name => readFileSync(join(root, name), 'utf8');
const asset = name => readFileSync(join(root, 'assets', name));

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
  const entries = loadTheaters(join(root, 'data/theaters'));
  const screens = entries.map(entry => entry.row);
  const dates = entries.flatMap(entry => entry.dates);
  const latest = dates.reduce((last, row) => row.最終確認日 > last ? row.最終確認日 : last, '');
  assert(latest, '最終確認日がありません');
  const [year, month, day] = latest.split('-').map(Number);
  const icons = groupIcons();
  const counts = new Map();
  const rows = entries.map(({ row, meta, stamps }) => {
    assert(Object.hasOwn(icons, row.グループ), 'グループが未登録です ' + row.劇場);
    counts.set(row.上映方式, (counts.get(row.上映方式) ?? 0) + 1);
    return renderRow(row, meta, stamps, headers);
  });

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
    LASTCHECKISO: latest,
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
  writeFileSync(join(output, 'screens.csv'), encodeCsv(screens, csvColumns));
  writeFileSync(join(output, 'dates.csv'), encodeCsv(dates));
  writeFileSync(join(output, 'eisuku-site.zip'), siteZip(files));
  return `${values.VENUECOUNT}館・${rows.length}スクリーン  ${join(site, 'index.html')}`;
}

if (import.meta.main) console.log(build());
