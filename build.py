"""CSV、出典、テンプレートから公開サイトと単体HTMLを生成する。"""
import base64
import csv
import json
import re
from collections import Counter
from datetime import date
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile

from src.render import publish_files, seat_icon, theater_links

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
ASSETS = ROOT / "assets"
OUTPUT = ROOT / "build"
# 値はテンプレートの上映方式別 CSS クラスに対応する。
FORMATS = {
    "ScreenX": 0, "4DX": 1, "ULTRA 4DX": 2, "MX4D": 6,
    "Dolby Cinema": 3, "Dolby Vision+Atmos": 4, "IMAX": 5,
}


def read_csv(name):
    with (DATA / name).open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def read_json(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def field_dates():
    stamps = {}
    fields = {"最終確認日": "checked", "最終調査日": "research", "掲載記録日": "record"}
    for row in read_csv("dates.csv"):
        key = tuple(row[k] for k in ("公式サイト", "スクリーン", "上映方式", "項目"))
        values = [(v, row[k]) for k, v in fields.items() if row[k]]
        if len(values) != 1 or key in stamps:
            raise ValueError(f"日付が空か重複しています {key}")
        kind, iso = values[0]
        date.fromisoformat(iso)
        value = row["掲載内容"]
        if kind == "checked" and value in {"未確認", "共通", "休止情報", "デジタル（詳細不明）"}:
            raise ValueError(f"未確認の値には調査日か掲載記録日を指定してください {key}")
        stamps[key] = (value, kind, iso)
    return stamps


def host(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username:
        raise ValueError(f"URLを確認してください {url}")
    return parsed.hostname


def screen_link(row, facility):
    site = host(row["公式サイト"])
    if host(facility) != site:
        raise ValueError(f"施設案内のドメインを確認してください {facility}")
    room = escape(row["スクリーン"])
    name = escape(row["劇場"]) + "（" + room + "）"

    def link(cls, url, label, content):
        return (f'<a class="{cls}" href="{escape(url)}" target="_blank" rel="noopener noreferrer" '
                f'title="{label}" aria-label="{label}">{content}</a>')

    result = link("screenLink", facility, name + "の公式施設案内を別タブで開く", room)
    seat = row["座席表URL"]
    if seat:
        allowed = {site}
        if site == "www.aeoncinema.com":
            allowed.add("theater.aeoncinema.com")
        if host(seat) not in allowed or row["座席表出典"] != "劇場公式":
            raise ValueError(f"公式座席表を確認してください {seat}")
        result += link("seatmap", seat, name + "の座席表を開く（劇場公式・別タブ）", seat_icon())
    return '<span class="roomLinks">' + result + '</span>'


def render_row(row, meta, dates, headers):
    values = [escape(row[k]) for k in headers]
    key = tuple(row[k] for k in ("公式サイト", "スクリーン", "上映方式"))
    stamps = {}
    for i, name in enumerate(headers[3:], 3):
        stamp = dates.pop((*key, name), None)
        if stamp:
            if stamp[0] != row[name]:
                raise ValueError(f"日付の掲載内容が一致しません {key} {name}")
            stamps[i] = stamp[1:]

    if int(row["座席数"]) <= 0 or host(meta["eiga"]) != "eiga.com":
        raise ValueError(key)
    values[1] = theater_links([row["都道府県"], row["劇場"], row["公式サイト"]], meta["eiga"])
    values[3] = screen_link(row, meta["facility"])
    values[4] = f'<strong class="f{FORMATS[row["上映方式"]]}">{values[4]}</strong>'
    if "geometry" in meta:
        expected = [row["側面スクリーン形状"], row["側面スクリーン角度"]]
        if [item["value"] for item in meta["geometry"]] != expected:
            raise ValueError(f"側面スクリーンの記載が一致しません {key}")
        for item in meta["geometry"]:
            host(item["ref"][1])
    for _, url in meta["refs"] + meta.get("seat-effects", []):
        host(url)
    attrs = {"refs": meta["refs"], "dates": json.dumps(stamps, separators=(",", ":"))}
    for name in ("seat-effects", "schedule", "cinefav", "geometry"):
        if name in meta:
            if name in ("schedule", "cinefav"):
                host(meta[name])
            attrs[name] = meta[name]

    def attr(value):
        return escape(value if isinstance(value, str) else json.dumps(value, ensure_ascii=False))

    data = " ".join(f'data-{k}="{attr(v)}"' for k, v in attrs.items())
    cells = "".join(('<td class="na">' if v in ("-", "—", "未確認") else "<td>") +
                    v + "</td>" for v in values)
    return f"<tr {data}>{cells}</tr>"


def encoded(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def group_icons():
    signatures = {b"\0\0\1\0": "x-icon", b"\x89PNG": "png", b"\xff\xd8": "jpeg",
                  b"<?xml": "svg+xml", b"<svg": "svg+xml"}
    icons = {}
    for name, key in read_json("groups.json").items():
        path = ASSETS / "groups" / (key + ".icon")
        data = path.read_bytes()
        mime = next(m for prefix, m in signatures.items() if data.startswith(prefix))
        icons[name] = "data:image/" + mime + ";base64," + encoded(path)
    return icons


def build():
    screens = read_csv("screens.csv")
    sources = read_json("sources.json")
    dates = field_dates()
    latest = max(iso for _, kind, iso in dates.values() if kind == "checked")
    year, month, day = map(int, latest.split("-"))
    columns = list(screens[0])
    headers = ["グループ", "劇場", "都道府県", "スクリーン", "上映方式", "座席数"]
    headers += columns[columns.index("正面スクリーン比率"):]
    effects = headers[headers.index("雨"):headers.index("音響")]
    rows = []
    icons = group_icons()
    for row in screens:
        key = row["劇場"] + "|" + row["スクリーン"]
        if key not in sources or row["グループ"] not in icons:
            raise ValueError(f"重複、出典またはロゴの不足 {key}")
        rows.append(render_row(row, sources.pop(key), dates, headers))
    if dates or sources:
        raise ValueError(f"一致しない日付または出典 {list(dates)[:2]} {list(sources)[:2]}")

    counts = Counter(row["上映方式"] for row in screens)
    values = {
        "GROUP_ICON_DATA": json.dumps(icons, ensure_ascii=False),
        "SEAT_OFFICIAL_ICON": seat_icon(),
        "CINEFAVICON": encoded(ASSETS / "cinefav.png"),
        "STILLDATA": encoded(ASSETS / "landscape.jpg"),
        "EIGA_FAVICON": encoded(ASSETS / "eiga.ico"),
        "FXHEAD": "".join(f"<th>{escape(n)}</th>" for n in effects),
        "ROWSHERE": "\n".join(rows),
        "FORMAT_TOTALS": "\n".join(f"<div><dt>{name}</dt><dd>{counts[name]}</dd></div>"
                                   for name in FORMATS if counts[name]),
        "VENUECOUNT": str(len({row["劇場"] for row in screens})),
        "SCREENCOUNT": str(len(rows)),
        "LASTCHECKISO": latest,
        "LASTCHECKDATE": f"{year}年{month}月{day}日",
    }
    template = (ROOT / "src/template.html").read_text(encoding="utf-8")
    for k in values:
        if k not in template:
            raise ValueError(f"テンプレートに {k} がありません")
    page = re.sub("|".join(values), lambda m: values[m[0]], template)
    site = OUTPUT / "site"
    site.mkdir(exist_ok=True, parents=True)
    files = publish_files(page, ASSETS / "site", site)
    with ZipFile(OUTPUT / "eisuku-site.zip", "w", compression=ZIP_DEFLATED) as archive:
        for name in files:
            archive.write(site / name, name)
    print(f'{values["VENUECOUNT"]}館・{len(rows)}スクリーン  {site / "index.html"}')


if __name__ == "__main__":
    build()
