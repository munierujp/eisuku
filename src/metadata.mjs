export const PUBLIC_BASE = 'https://eisuku.munieru.app/'
const description = '全国のScreenX・4DX・ULTRA 4DX・MX4D・Dolby Cinema・Dolby Vision+Atmos・IMAXを、スクリーンの比率やサイズ、座席数、音響、演出で比較できます。'
const alt = 'えいすく 〜映画館のスクリーン比べてみた〜。赤い客席が並ぶ映画館の正面スクリーンに、夕暮れの湖と山並みが映る。'
export const icons = [
  ['icon', 'image/x-icon', '16x16 32x32 48x48', 'favicon.ico'],
  ['icon', 'image/png', '32x32', 'icon-32.png'],
  ['icon', 'image/svg+xml', 'any', 'favicon.svg'],
  ['apple-touch-icon', 'image/png', '180x180', 'apple-touch-icon.png'],
]

export const title = 'えいすく 〜映画館のスクリーン比べてみた〜'
const share = PUBLIC_BASE + 'eisuku-ogp.png'
export const tags = {
  'og:type': 'website',
  'og:locale': 'ja_JP',
  'og:site_name': 'えいすく',
  'og:title': title,
  'og:description': description,
  'og:url': PUBLIC_BASE,
  'og:image': share,
  'og:image:type': 'image/png',
  'og:image:width': '1200',
  'og:image:height': '630',
  'og:image:alt': alt,
  description,
  'twitter:card': 'summary_large_image',
  'twitter:description': description,
  'twitter:image': share,
  'twitter:image:alt': alt,
  'twitter:title': title,
}
