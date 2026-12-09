import {existsSync} from 'node:fs'
import sharp from 'sharp'

const LARGEUR = 1200
const HAUTEUR = 630
const MARGE = 120

const sources = ['public/media/logo.svg', 'public/media/logo-grand.png', 'public/media/logo.png']
const source = sources.find((chemin) => existsSync(chemin))

const logo = await sharp(source, {density: 400})
  .trim()
  .resize({
    width: LARGEUR - MARGE * 2,
    height: HAUTEUR - MARGE * 2,
    fit: 'inside',
    withoutEnlargement: source.endsWith('logo.png'),
  })
  .toBuffer()

await sharp({create: {width: LARGEUR, height: HAUTEUR, channels: 3, background: '#FFFFFF'}})
  .composite([{input: logo, gravity: 'center'}])
  .png()
  .toFile('public/og.png')

console.log(`public/og.png prêt, à partir de ${source}`)