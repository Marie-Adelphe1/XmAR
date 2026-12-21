const MODELE = './models/u2netp.onnx'
const ENTREE = 320
const MOYENNE = [0.485, 0.456, 0.406]
const ECART = [0.229, 0.224, 0.225]
const HAUTEUR_MAX = 900
const SEUIL_BAS = 40
const SEUIL_PLEIN = 110
const SEUIL_SUR = 170
const PART_ILOT = 0.08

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

const couleurMoyenne = (image) => {
  const c = toile(1, 1)
  const ctx = c.getContext('2d', {willReadFrequently: true})
  ctx.drawImage(image, 0, 0, 1, 1)
  const [r, v, b] = ctx.getImageData(0, 0, 1, 1).data
  return `rgb(${r},${v},${b})`
}

const garderSujet = (a, l, h) => {
  const garde = new Uint8Array(l * h)
  const file = new Int32Array(l * h)
  let debut = 0
  let fin = 0
  for (let i = 0; i < l * h; i++) {
    if (a[i] > SEUIL_SUR) {
      garde[i] = 1
      file[fin++] = i
    }
  }
  while (debut < fin) {
    const i = file[debut++]
    const x = i % l
    const voisins = [x > 0 ? i - 1 : -1, x < l - 1 ? i + 1 : -1, i - l, i + l]
    for (const j of voisins) {
      if (j >= 0 && j < l * h && !garde[j] && a[j] > SEUIL_BAS) {
        garde[j] = 1
        file[fin++] = j
      }
    }
  }

  const etiquettes = new Int32Array(l * h)
  const tailles = [0]
  for (let depart = 0; depart < l * h; depart++) {
    if (!garde[depart] || etiquettes[depart]) continue
    const n = tailles.length
    let taille = 0
    debut = 0
    fin = 0
    file[fin++] = depart
    etiquettes[depart] = n
    while (debut < fin) {
      const i = file[debut++]
      taille++
      const x = i % l
      for (let dy = -l; dy <= l; dy += l) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((dx < 0 && x === 0) || (dx > 0 && x === l - 1)) continue
          const j = i + dy + dx
          if (j >= 0 && j < l * h && garde[j] && !etiquettes[j]) {
            etiquettes[j] = n
            file[fin++] = j
          }
        }
      }
    }
    tailles.push(taille)
  }
  const minimum = Math.max(...tailles) * PART_ILOT
  for (let i = 0; i < l * h; i++) {
    if (garde[i] && tailles[etiquettes[i]] < minimum) garde[i] = 0
  }
  return garde
}

const masque = async (image) => {
  const {ort, session} = await preparer()
  const largeur = image.naturalWidth
  const hauteur = image.naturalHeight
  const k = ENTREE / Math.max(largeur, hauteur)
  const l = Math.max(1, Math.round(largeur * k))
  const h = Math.max(1, Math.round(hauteur * k))
  const ox = Math.floor((ENTREE - l) / 2)
  const oy = Math.floor((ENTREE - h) / 2)

  const carre = toile(ENTREE, ENTREE)
  const ctx = carre.getContext('2d', {willReadFrequently: true})
  ctx.fillStyle = couleurMoyenne(image)
  ctx.fillRect(0, 0, ENTREE, ENTREE)
  ctx.drawImage(image, ox, oy, l, h)
  const pixels = ctx.getImageData(0, 0, ENTREE, ENTREE).data
  const taille = ENTREE * ENTREE

  const donnees = new Float32Array(3 * taille)
  for (let i = 0; i < taille; i++) {
    for (let c = 0; c < 3; c++) donnees[c * taille + i] = (pixels[i * 4 + c] / 255 - MOYENNE[c]) / ECART[c]
  }
  const resultats = await session.run({[session.inputNames[0]]: new ort.Tensor('float32', donnees, [1, 3, ENTREE, ENTREE])})
  const sortieModele = resultats[session.outputNames[0]].data

  const brut = new Float32Array(l * h)
  let min = Infinity
  let max = -Infinity
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < l; x++) {
      const v = sortieModele[(y + oy) * ENTREE + x + ox]
      brut[y * l + x] = v
      if (v < min) min = v
      if (v > max) max = v
    }
  }
  const a = new Float32Array(l * h)
  for (let i = 0; i < l * h; i++) a[i] = ((brut[i] - min) / (max - min || 1)) * 255

  const garde = garderSujet(a, l, h)
  const sortie = toile(l, h)
  const cs = sortie.getContext('2d')
  const image8 = cs.createImageData(l, h)
  let couverture = 0
  for (let i = 0; i < l * h; i++) {
    const alpha = garde[i] ? Math.min(255, Math.max(0, Math.round((a[i] - SEUIL_BAS) * 255 / (SEUIL_PLEIN - SEUIL_BAS)))) : 0
    if (alpha > 128) couverture++
    image8.data[i * 4 + 3] = alpha
  }
  cs.putImageData(image8, 0, 0)
  return {toile: sortie, couverture: couverture / (l * h)}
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
