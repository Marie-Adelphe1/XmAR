import * as THREE from 'three'

const EPAISSEUR = 0.06
const COUCHES = 9
const COULEUR_TRANCHE = '#E6DDD2'

const toile = (l, h) => {
  const c = document.createElement('canvas')
  c.width = l
  c.height = h
  return c
}

const silhouette = (image, couleur) => {
  const c = toile(image.width, image.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = couleur
  ctx.fillRect(0, 0, c.width, c.height)
  return c
}

const dos = (image, lignes) => {
  const c = toile(image.width, image.height)
  const ctx = c.getContext('2d')
  ctx.save()
  ctx.translate(c.width, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(silhouette(image, '#FFFFFF'), 0, 0)
  ctx.restore()
  ctx.globalCompositeOperation = 'source-atop'
  const base = Math.max(14, Math.round(c.width / 11))
  const tailles = [base * 1.2, base, base * 0.6]
  const couleurs = ['#B8232F', '#521119', 'rgba(82, 17, 25, 0.55)']
  const total = tailles.slice(0, lignes.length).reduce((a, b) => a + b * 1.4, 0)
  let y = c.height * 0.5 - total / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  lignes.forEach((ligne, i) => {
    ctx.font = `900 ${Math.round(tailles[i])}px Nunito, sans-serif`
    ctx.fillStyle = couleurs[i]
    ctx.fillText(ligne, c.width / 2, y)
    y += tailles[i] * 1.4
  })
  return c
}

const texture = (source) => {
  const t = new THREE.CanvasTexture(source)
  if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export const aDeLaTransparence = (image) => {
  const c = toile(16, 16)
  const ctx = c.getContext('2d', {willReadFrequently: true})
  ctx.drawImage(image, 0, 0, 16, 16)
  const d = ctx.getImageData(0, 0, 16, 16).data
  return [0, 15, 240, 255].some((i) => d[i * 4 + 3] < 20)
}

const RESOLUTION = 72
const BOMBE = 0.24
const GRAIN = 0.012

const carteRelief = (image, colonnes, lignes) => {
  const c = toile(colonnes + 1, lignes + 1)
  const ctx = c.getContext('2d', {willReadFrequently: true})
  ctx.drawImage(image, 0, 0, c.width, c.height)
  const pixels = ctx.getImageData(0, 0, c.width, c.height).data
  const l = c.width
  const h = c.height
  const distance = new Float32Array(l * h)
  const lumiere = new Float32Array(l * h)
  for (let i = 0; i < l * h; i++) {
    distance[i] = pixels[i * 4 + 3] > 128 ? 1e6 : 0
    lumiere[i] = (pixels[i * 4] * 0.3 + pixels[i * 4 + 1] * 0.59 + pixels[i * 4 + 2] * 0.11) / 255
  }
  const passe = (x, y, dx, dy, cout) => {
    const nx = x + dx
    const ny = y + dy
    const v = nx < 0 || ny < 0 || nx >= l || ny >= h ? 0 : distance[ny * l + nx]
    return v + cout
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < l; x++) {
      const i = y * l + x
      if (!distance[i]) continue
      distance[i] = Math.min(distance[i], passe(x, y, -1, 0, 1), passe(x, y, 0, -1, 1), passe(x, y, -1, -1, 1.414), passe(x, y, 1, -1, 1.414))
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = l - 1; x >= 0; x--) {
      const i = y * l + x
      if (!distance[i]) continue
      distance[i] = Math.min(distance[i], passe(x, y, 1, 0, 1), passe(x, y, 0, 1, 1), passe(x, y, 1, 1, 1.414), passe(x, y, -1, 1, 1.414))
    }
  }
  let max = 0
  for (const d of distance) if (d > max && d < 1e5) max = d
  const relief = new Float32Array(l * h)
  for (let i = 0; i < l * h; i++) {
    if (!distance[i] || !max) continue
    const n = Math.min(1, distance[i] / max)
    relief[i] = Math.sqrt(1 - (1 - n) * (1 - n)) + (lumiere[i] - 0.5) * (GRAIN / BOMBE) * Math.min(1, n * 4)
  }
  return relief
}

export const creerFigurine3D = (image, hauteur, lignesDos) => {
  const largeur = hauteur * image.width / image.height
  const colonnes = Math.max(8, Math.round(RESOLUTION * Math.min(1, image.width / image.height)))
  const lignes = Math.max(8, Math.round(RESOLUTION * Math.min(1, image.height / image.width)))
  const plat = new THREE.PlaneGeometry(largeur, hauteur)
  plat.translate(0, hauteur / 2, 0)
  const groupe = new THREE.Group()

  const bombee = new THREE.PlaneGeometry(largeur, hauteur, colonnes, lignes)
  bombee.translate(0, hauteur / 2, 0)
  const relief = carteRelief(image, colonnes, lignes)
  const positions = bombee.attributes.position
  for (let i = 0; i < positions.count; i++) positions.setZ(i, relief[i] * BOMBE * hauteur)
  bombee.computeVertexNormals()

  const carte = texture(image)
  const devant = new THREE.Mesh(bombee, new THREE.MeshStandardMaterial({
    map: carte, emissiveMap: carte, emissive: 0xffffff, emissiveIntensity: 0.45,
    roughness: 0.75, metalness: 0, alphaTest: 0.5,
  }))
  devant.position.z = EPAISSEUR / 2
  groupe.add(devant)

  const arriere = new THREE.Mesh(plat, new THREE.MeshBasicMaterial({map: texture(dos(image, lignesDos)), alphaTest: 0.5, toneMapped: false}))
  arriere.rotation.y = Math.PI
  arriere.position.z = -EPAISSEUR / 2
  groupe.add(arriere)

  const tranche = new THREE.MeshBasicMaterial({map: texture(silhouette(image, COULEUR_TRANCHE)), alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false})
  for (let i = 1; i < COUCHES; i++) {
    const couche = new THREE.Mesh(plat, tranche)
    couche.position.z = EPAISSEUR / 2 - (EPAISSEUR * i) / COUCHES
    couche.raycast = () => {}
    groupe.add(couche)
  }
  return {groupe, largeur, devant}
}

export const chargerImage = (url) => new Promise((resoudre, rejeter) => {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => resoudre(image)
  image.onerror = rejeter
  image.src = url
})

export const creerRotation = () => {
  const etat = {decalage: 0, derniere: -Infinity}
  return {
    glisser: (dx) => {
      etat.decalage += dx * 0.012
      etat.derniere = performance.now()
    },
    appliquer: (pivot, angleVise) => {
      if (performance.now() - etat.derniere > 2500) etat.decalage *= 0.94
      let ecart = angleVise + etat.decalage - pivot.rotation.y
      ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart))
      pivot.rotation.y += ecart * 0.15
    },
  }
}
