import * as THREE from 'three'

const EPAISSEUR = 0.04
const COUCHES = 7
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

export const creerFigurine3D = (image, hauteur, lignesDos) => {
  const largeur = hauteur * image.width / image.height
  const geometrie = new THREE.PlaneGeometry(largeur, hauteur)
  geometrie.translate(0, hauteur / 2, 0)
  const groupe = new THREE.Group()

  const devant = new THREE.Mesh(geometrie, new THREE.MeshBasicMaterial({map: texture(image), alphaTest: 0.5, toneMapped: false}))
  devant.position.z = EPAISSEUR / 2
  groupe.add(devant)

  const arriere = new THREE.Mesh(geometrie, new THREE.MeshBasicMaterial({map: texture(dos(image, lignesDos)), alphaTest: 0.5, toneMapped: false}))
  arriere.rotation.y = Math.PI
  arriere.position.z = -EPAISSEUR / 2
  groupe.add(arriere)

  const tranche = new THREE.MeshBasicMaterial({map: texture(silhouette(image, COULEUR_TRANCHE)), alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false})
  for (let i = 1; i < COUCHES; i++) {
    const couche = new THREE.Mesh(geometrie, tranche)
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
