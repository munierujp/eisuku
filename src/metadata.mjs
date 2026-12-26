export const PUBLIC_BASE = 'https://sukuera.munieru.app/'
export const siteName = 'スクエラ'
export const shareImage = 'sukuera-ogp.png'
const formats = 'IMAX・Dolby Cinema・ScreenX・4DX・ULTRA 4DX・MX4DなどのPLF'
const purpose = 'を中心に、全国の映画館のスクリーンを比較できるウェブサービス'
export const shortDescription = formats + purpose
export const description = formats + '（プレミアム・ラージ・フォーマット）' + purpose +
  'です。スクリーンのサイズやアスペクト比、座席数、音響、特殊演出などを比較できます。'
const alt = '赤い客席が並ぶ映画館のスクリーンに、夕暮れの湖と山並みを背景に「スクエラ」の文字が映る。'
export const icons = /** @type {const} */ ([
  ['icon', 'image/x-icon', '16x16 32x32 48x48', 'favicon.ico'],
  ['icon', 'image/png', '32x32', 'icon-32.png'],
  ['icon', 'image/svg+xml', 'any', 'favicon.svg'],
  ['apple-touch-icon', 'image/png', '180x180', 'apple-touch-icon.png'],
])

const share = PUBLIC_BASE + shareImage
const xAccount = '@munieru_jp'
export const tags = {
  author: 'ムニエル',
  'og:type': 'website',
  'og:locale': 'ja_JP',
  'og:site_name': siteName,
  'og:title': siteName,
  'og:description': description,
  'og:url': PUBLIC_BASE,
  'og:image': share,
  'og:image:type': 'image/png',
  'og:image:width': '1200',
  'og:image:height': '630',
  'og:image:alt': alt,
  description,
  'twitter:site': xAccount,
  'twitter:creator': xAccount,
  'twitter:card': 'summary_large_image',
  'twitter:description': description,
  'twitter:image': share,
  'twitter:image:alt': alt,
  'twitter:title': siteName,
}
