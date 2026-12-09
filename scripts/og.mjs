import sharp from 'sharp'

const LARGEUR = 1200
const HAUTEUR = 630
const MARGE = 120

const logo = await sharp('public/media/logo.png')
  .trim()
  .resize({width: LARGEUR - MARGE * 2, height: HAUTEUR - MARGE * 2, fit: 'inside'})
  .toBuffer()

await sharp({create: {width: LARGEUR, height: HAUTEUR, channels: 3, background: '#FFFFFF'}})
  .composite([{input: logo, gravity: 'center'}])
  .png()
  .toFile('public/og.png')

console.log('public/og.png prêt')
