export const PUBLIC_BASE = 'https://eisuku.munieru.app/'
export const siteName = 'スクエラ'
export const shareImage = 'sukuera-ogp.png'
const description = 'IMAXやDolby CinemaなどのPLFを中心に、全国の映画館のスクリーンを比較。画面の大きさや縦横比、音響から、観たい映画に合う劇場を探せます。ScreenXの側面スクリーンや4DX・MX4Dの演出も比べられます。'
const alt = 'スクエラ 〜映画館のスクリーン比べてみた〜。赤い客席が並ぶ映画館の正面スクリーンに、夕暮れの湖と山並みが映る。'
export const icons = [
  ['icon', 'image/x-icon', '16x16 32x32 48x48', 'favicon.ico'],
  ['icon', 'image/png', '32x32', 'icon-32.png'],
  ['icon', 'image/svg+xml', 'any', 'favicon.svg'],
  ['apple-touch-icon', 'image/png', '180x180', 'apple-touch-icon.png'],
]

export const title = siteName + '｜IMAXなどのPLFを劇場別に比較'
const share = PUBLIC_BASE + shareImage
export const tags = {
  'og:type': 'website',
  'og:locale': 'ja_JP',
  'og:site_name': siteName,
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
