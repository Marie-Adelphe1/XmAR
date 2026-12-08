import * as THREE from 'three'

export const adoucir = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const rebond = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2)

export const textureLueur = (() => {
  let texture = null
  return () => {
    if (texture) return texture
    const toile = document.createElement('canvas')
    toile.width = toile.height = 128
    const ctx = toile.getContext('2d')
    const degrade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    degrade.addColorStop(0, 'rgba(255, 240, 190, 1)')
    degrade.addColorStop(0.3, 'rgba(242, 193, 78, 0.6)')
    degrade.addColorStop(1, 'rgba(242, 193, 78, 0)')
    ctx.fillStyle = degrade
    ctx.fillRect(0, 0, 128, 128)
    texture = new THREE.CanvasTexture(toile)
    return texture
  }
})()

export const creerModele = (couleur, ruban, s) => {
  const h = s * 0.8
  const papier = new THREE.MeshStandardMaterial({color: couleur, roughness: 0.55})
  const interieur = new THREE.MeshStandardMaterial({color: 0x3A0A10, roughness: 0.95})
  const matRuban = new THREE.MeshStandardMaterial({color: ruban, roughness: 0.3, metalness: ruban === 0xD9A441 ? 0.6 : 0.1})
  const groupe = new THREE.Group()

  const boite = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), [papier, papier, interieur, papier, papier, papier])
  boite.position.y = h / 2
  const ruban1 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.01, h * 1.002, s * 0.16), matRuban)
  const ruban2 = new THREE.Mesh(new THREE.BoxGeometry(s * 0.16, h * 1.002, s * 1.01), matRuban)
  ruban1.position.y = ruban2.position.y = h / 2
  groupe.add(boite, ruban1, ruban2)

  const couvercle = new THREE.Group()
  couvercle.position.y = h
  const hc = s * 0.2
  const lc = s * 1.08
  const dessus = new THREE.Mesh(new THREE.BoxGeometry(lc, hc, lc), papier)
  dessus.position.y = hc / 2
  const rubanC1 = new THREE.Mesh(new THREE.BoxGeometry(lc * 1.01, hc * 1.01, s * 0.16), matRuban)
  const rubanC2 = new THREE.Mesh(new THREE.BoxGeometry(s * 0.16, hc * 1.01, lc * 1.01), matRuban)
  rubanC1.position.y = rubanC2.position.y = hc / 2
  couvercle.add(dessus, rubanC1, rubanC2)
  for (const cote of [-1, 1]) {
    const boucle = new THREE.Mesh(new THREE.TorusGeometry(s * 0.15, s * 0.035, 10, 28), matRuban)
    boucle.scale.set(1.25, 1, 1)
    boucle.position.set(cote * s * 0.17, hc + s * 0.1, 0)
    boucle.rotation.z = cote * 0.45
    couvercle.add(boucle)
  }
  const noeud = new THREE.Mesh(new THREE.SphereGeometry(s * 0.065, 16, 12), matRuban)
  noeud.position.y = hc + s * 0.03
  couvercle.add(noeud)
  groupe.add(couvercle)

  groupe.traverse((o) => { if (o.isMesh) o.castShadow = true })

  const poserCouvercle = (p) => {
    const haut = h + s * 0.9
    if (p < 0.35) {
      const q = adoucir(p / 0.35)
      couvercle.position.set(0, h + q * s * 0.9, 0)
      couvercle.rotation.set(0, 0, Math.sin(q * Math.PI) * 0.15)
    } else {
      const q = adoucir((p - 0.35) / 0.65)
      couvercle.position.set(q * s * 1.05, haut + (s * 0.05 - haut) * q + Math.sin(q * Math.PI) * s * 0.2, q * s * 0.35)
      couvercle.rotation.set(0, q * 0.6, q * 0.3)
    }
  }

  return {groupe, couvercle, hauteur: h, poserCouvercle}
}

export const creerEclat = (groupe, hauteur, s) => {
  const lueur = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textureLueur(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  }))
  lueur.position.y = hauteur
  lueur.scale.setScalar(0.01)
  lueur.raycast = () => {}
  groupe.add(lueur)

  const nombre = 40
  const positions = new Float32Array(nombre * 3)
  const graines = Array.from({length: nombre}, () => Math.random())
  const geometrie = new THREE.BufferGeometry()
  geometrie.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const fontaine = new THREE.Points(geometrie, new THREE.PointsMaterial({
    size: 0.05, map: textureLueur(), color: 0xffe2a8, transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  }))
  fontaine.raycast = () => {}
  groupe.add(fontaine)

  return (temps, force) => {
    lueur.material.opacity = force * (0.65 + Math.sin(temps * 2.4) * 0.15)
    lueur.scale.setScalar(s * (1.6 + force * 0.8))
    fontaine.material.opacity = force * 0.9
    if (force <= 0) return
    for (let i = 0; i < nombre; i++) {
      const cycle = (temps * 0.35 + graines[i]) % 1
      const angle = graines[i] * 40 + temps * 0.5
      const r = s * 0.15 + cycle * s * 0.25
      positions[i * 3] = Math.cos(angle) * r
      positions[i * 3 + 1] = hauteur + cycle * s * 2.2
      positions[i * 3 + 2] = Math.sin(angle) * r
    }
    geometrie.attributes.position.needsUpdate = true
  }
}

export const tournerVers = (objet, parent, camera, cible, vitesse = 0.1) => {
  cible.copy(camera.position)
  parent.worldToLocal(cible)
  let ecart = Math.atan2(cible.x - objet.position.x, cible.z - objet.position.z) - objet.rotation.y
  ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart))
  objet.rotation.y += ecart * vitesse
}

export const versEcran = (point, camera) => {
  point.project(camera)
  return {visible: point.z < 1, x: (point.x + 1) / 2 * window.innerWidth, y: (1 - point.y) / 2 * window.innerHeight}
}
