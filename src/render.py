"""サイトに埋め込むリンク、アイコン、メタデータの生成。"""
from base64 import b64encode
from html import escape as esc
from urllib.parse import urlencode, urlsplit
import re
import struct

PUBLIC_BASE = 'https://eisuku.munieru.app/'
DESCRIPTION = '全国のScreenX・4DX・ULTRA 4DX・MX4D・Dolby Cinema・Dolby Vision+Atmos・IMAXを、スクリーンの比率やサイズ、座席数、音響、演出で比較できます。'
ALT = 'えいすく 〜映画館のスクリーン比べてみた〜。赤い客席が並ぶ映画館の正面スクリーンに、夕暮れの湖と山並みが映る。'
OG_FILE = 'eisuku-ogp.png'
ICONS = [('icon','image/x-icon','16x16 32x32 48x48','favicon.ico'),
         ('icon','image/png','32x32','icon-32.png'),
         ('icon','image/svg+xml','any','favicon.svg'),
         ('apple-touch-icon','image/png','180x180','apple-touch-icon.png')]


def link(url,label,cls=''):
    return f'<a class="{cls}" href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(label)}</a>'
def seat_icon():
    shape='<path d="M5.5 12V6a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v6M5 19v2m14-2v2"/><path d="M6 14v-2a2 2 0 0 0-4 0v4a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-4a2 2 0 0 0-4 0v2Z"/>'
    return '<svg class="seatIcon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>'
def theater_links(row, schedule):
    official=link(row[2],row[1],'theater')
    query=urlencode({'api':1,'query':row[0]+' '+row[1]})
    label=esc(row[1]+'をGoogle マップで開く（別タブ）')
    location=f'<a href="https://www.google.com/maps/search/?{esc(query)}" target="_blank" rel="noopener noreferrer" class="mapLink" title="{label}" aria-label="{label}"><svg class="mapPin" width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M12 1.8a8.6 8.6 0 0 0-8.6 8.6c0 5.3 6.1 10.4 7.9 11.8a1.15 1.15 0 0 0 1.4 0c1.8-1.4 7.9-6.5 7.9-11.8A8.6 8.6 0 0 0 12 1.8Zm0 5.1a3.45 3.45 0 1 0 0 6.9 3.45 3.45 0 0 0 0-6.9Z"/></svg></a>'
    schedule_label=esc(row[1]+'の上映スケジュールを映画.comで開く（別タブ）')
    schedule=f'<a href="{esc(schedule)}" target="_blank" rel="noopener noreferrer" class="eigaLink" title="{schedule_label}" aria-label="{schedule_label}"><span class="eigaMark" aria-hidden="true"></span></a>'
    return f'<span class="venueLinks">{official}<span class="venueActions">{location}{schedule}</span></span>'

def validate_site(s):
    removed = {'www.tripadvisor.jp', 'map.yahoo.co.jp', 'press.moviewalker.jp'}
    assert not any(k in s for k in removed)
    assert not re.search(r'(?i)\b(?:fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket)|(?:src|poster|data-src)="https?://|<link[^>]*rel="(?:preconnect|prefetch|prerender)',s)

def publish_files(page, assets, out):
    title=re.search(r'<title>(.*?)</title>',page)[1]
    assert page.count('<!--SITE_METADATA-->')==1
    assert PUBLIC_BASE.endswith('/') and urlsplit(PUBLIC_BASE).scheme=='https'
    pic=(assets / OG_FILE).read_bytes()
    assert struct.unpack('>II',pic[16:24])==(1200,630)
    share=PUBLIC_BASE+OG_FILE
    tags={'description':DESCRIPTION,'og:type':'website','og:locale':'ja_JP','og:site_name':'えいすく',
                            'og:title':title,'og:description':DESCRIPTION,'og:url':PUBLIC_BASE,'og:image':share,
                            'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','og:image:alt':ALT,
                            'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':DESCRIPTION,
                            'twitter:image':share,'twitter:image:alt':ALT}
    def render(offline):
        head=[]
        for key,value in tags.items():
            attr='property' if key.startswith('og:') else 'name'
            head.append(f'<meta {attr}="{key}" content="{esc(value,quote=True)}">')
        for rel,mime,sizes,name in ICONS:
            href=name
            if offline:href='data:'+mime+';base64,'+b64encode((assets/name).read_bytes()).decode('ascii')
            head.append(f'<link rel="{rel}" type="{mime}" sizes="{sizes}" href="{href}">')
        result=page.replace('<!--SITE_METADATA-->','\n'.join(head))
        validate_site(result)
        return result
    preview=render(True)
    site=render(False)
    (out.parent/'screenx.html').write_text(preview, encoding='utf-8')
    (out/OG_FILE).write_bytes(pic)
    (out/'index.html').write_text(site, encoding='utf-8')
    for *_, name in ICONS:
        (out/name).write_bytes((assets/name).read_bytes())
    return ['index.html', OG_FILE, *(icon[-1] for icon in ICONS)]
