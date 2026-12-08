const MODELE = './models/u2netp.onnx'
const ENTREE = 320
const MOYENNE = [0.485, 0.456, 0.406]
const ECART = [0.229, 0.224, 0.225]
const HAUTEUR_MAX = 900

let preparation = null

const preparer = () => {
  if (!preparation) {
    preparation = (async () => {
      const ort = await import('onnxruntime-web/wasm')
      ort.env.wasm.numThreads = 1
      if (!ort.env.wasm.wasmPaths) ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort.env.versions?.web || '1.31.1'}/dist/`
      const session = await ort.InferenceSession.create(MODELE, {executionProviders: ['wasm']})
      return {ort, session}
    })()
    preparation.catch(() => { preparation = null })
  }
  return preparation
}

const chargerImage = (blob) => new Promise((resoudre, rejeter) => {
  const image = new Image()
  image.onload = () => resoudre(image)
  image.onerror = rejeter
  image.src = URL.createObjectURL(blob)
})

const toile = (l, h) => {
  const c = document.createElement('canvas')
  c.width = l
  c.height = h
  return c
}

const masque = async (image) => {
  const {ort, session} = await preparer()
  const petite = toile(ENTREE, ENTREE)
  const ctx = petite.getContext('2d', {willReadFrequently: true})
  ctx.drawImage(image, 0, 0, ENTREE, ENTREE)
  const pixels = ctx.getImageData(0, 0, ENTREE, ENTREE).data
  const taille = ENTREE * ENTREE
  const donnees = new Float32Array(3 * taille)
  for (let i = 0; i < taille; i++) {
    for (let c = 0; c < 3; c++) donnees[c * taille + i] = (pixels[i * 4 + c] / 255 - MOYENNE[c]) / ECART[c]
  }
  const resultats = await session.run({[session.inputNames[0]]: new ort.Tensor('float32', donnees, [1, 3, ENTREE, ENTREE])})
  const sortie = resultats[session.outputNames[0]].data
  let min = Infinity
  let max = -Infinity
  for (const v of sortie) {
    if (v < min) min = v
    if (v > max) max = v
  }
  const image8 = ctx.createImageData(ENTREE, ENTREE)
  let couverture = 0
  for (let i = 0; i < taille; i++) {
    const a = Math.round(((sortie[i] - min) / (max - min || 1)) * 255)
    if (a > 128) couverture++
    image8.data[i * 4 + 3] = a
  }
  ctx.putImageData(image8, 0, 0)
  return {toile: petite, couverture: couverture / taille}
}

const encoder = async (c) => {
  const versBlob = (type) => new Promise((r) => c.toBlob(r, type, 0.9))
  const webp = await versBlob('image/webp')
  if (webp && webp.type === 'image/webp') return webp
  return versBlob('image/png')
}

export const detourer = async (blob) => {
  const image = await chargerImage(blob)
  try {
    const {toile: m, couverture} = await masque(image)
    if (couverture < 0.03 || couverture > 0.92) return null

    const l = image.naturalWidth
    const h = image.naturalHeight
    const decoupe = toile(l, h)
    const ctx = decoupe.getContext('2d', {willReadFrequently: true})
    ctx.drawImage(m, 0, 0, l, h)
    const alpha = ctx.getImageData(0, 0, l, h)
    for (let i = 3; i < alpha.data.length; i += 4) {
      const a = alpha.data[i]
      alpha.data[i] = a < 90 ? 0 : a > 170 ? 255 : Math.round((a - 90) * 255 / 80)
    }
    ctx.putImageData(alpha, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.drawImage(image, 0, 0)

    const donnees = ctx.getImageData(0, 0, l, h).data
    let x0 = l, y0 = h, x1 = 0, y1 = 0
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < l; x += 2) {
        if (donnees[(y * l + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
        }
      }
    }
    if (x1 <= x0 || y1 <= y0) return null

    const bord = Math.max(8, Math.round(Math.max(x1 - x0, y1 - y0) * 0.03))
    const echelle = Math.min(1, HAUTEUR_MAX / (y1 - y0 + bord * 2))
    const lf = Math.round((x1 - x0 + bord * 2) * echelle)
    const hf = Math.round((y1 - y0 + bord * 2) * echelle)
    const sujet = toile(lf, hf)
    sujet.getContext('2d').drawImage(decoupe, x0 - bord, y0 - bord, x1 - x0 + bord * 2, y1 - y0 + bord * 2, 0, 0, lf, hf)

    const blanc = toile(lf, hf)
    const cb = blanc.getContext('2d')
    cb.drawImage(sujet, 0, 0)
    cb.globalCompositeOperation = 'source-in'
    cb.fillStyle = '#FFFFFF'
    cb.fillRect(0, 0, lf, hf)

    const final = toile(lf, hf)
    const cf = final.getContext('2d')
    const r = bord * echelle * 0.8
    for (let k = 0; k < 24; k++) {
      const angle = (k / 24) * Math.PI * 2
      cf.drawImage(blanc, Math.cos(angle) * r, Math.sin(angle) * r)
    }
    cf.drawImage(sujet, 0, 0)
    return encoder(final)
  } finally {
    URL.revokeObjectURL(image.src)
  }
}

export const prechargerDetourage = () => { preparer().catch(() => {}) }
