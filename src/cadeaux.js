import * as THREE from 'three'
import {creerInterfaceAma} from './ama'
import {t} from './textes'

const TAILLE_CADEAU = 0.6
const RAYON = 1.45
const DUREE_OUVERTURE = 1.6
const HAUTEUR_FIGURINE = 1.4
const ECART_FIGURINE = 0.3
const VOLUME_MUSIQUE = 0.25
const VOLUME_MUSIQUE_VOIX = 0.05
const CLE_OUVERTS = 'xmar-ouverts'

const adoucir = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const rebond = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2)

const lireOuverts = () => {
  try { return JSON.parse(localStorage.getItem(CLE_OUVERTS) || '[]') } catch (e) { return [] }
}
const noterOuvert = (id) => {
  try {
    const ouverts = lireOuverts()
    if (!ouverts.includes(id)) localStorage.setItem(CLE_OUVERTS, JSON.stringify([...ouverts, id]))
  } catch (e) {}
}

const textureLueur = () => {
  const toile = document.createElement('canvas')
  toile.width = toile.height = 128
  const ctx = toile.getContext('2d')
  const degrade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  degrade.addColorStop(0, 'rgba(255, 240, 190, 1)')
  degrade.addColorStop(0.3, 'rgba(242, 193, 78, 0.6)')
  degrade.addColorStop(1, 'rgba(242, 193, 78, 0)')
  ctx.fillStyle = degrade
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(toile)
}

const creerModele = (couleur, s) => {
  const h = s * 0.8
  const papier = new THREE.MeshStandardMaterial({color: couleur, roughness: 0.55})
  const interieur = new THREE.MeshStandardMaterial({color: 0x3A0A10, roughness: 0.95})
  const or = new THREE.MeshStandardMaterial({color: 0xD9A441, roughness: 0.3, metalness: 0.6})
  const groupe = new THREE.Group()

  const boite = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), [papier, papier, interieur, papier, papier, papier])
  boite.position.y = h / 2
  const ruban1 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.01, h * 1.002, s * 0.16), or)
  const ruban2 = new THREE.Mesh(new THREE.BoxGeometry(s * 0.16, h * 1.002, s * 1.01), or)
  ruban1.position.y = ruban2.position.y = h / 2
  groupe.add(boite, ruban1, ruban2)

  const couvercle = new THREE.Group()
  couvercle.position.y = h
  const hc = s * 0.2
  const lc = s * 1.08
  const dessus = new THREE.Mesh(new THREE.BoxGeometry(lc, hc, lc), papier)
  dessus.position.y = hc / 2
  const rubanC1 = new THREE.Mesh(new THREE.BoxGeometry(lc * 1.01, hc * 1.01, s * 0.16), or)
  const rubanC2 = new THREE.Mesh(new THREE.BoxGeometry(s * 0.16, hc * 1.01, lc * 1.01), or)
  rubanC1.position.y = rubanC2.position.y = hc / 2
  couvercle.add(dessus, rubanC1, rubanC2)
  for (const cote of [-1, 1]) {
    const boucle = new THREE.Mesh(new THREE.TorusGeometry(s * 0.15, s * 0.035, 10, 28), or)
    boucle.scale.set(1.25, 1, 1)
    boucle.position.set(cote * s * 0.17, hc + s * 0.1, 0)
    boucle.rotation.z = cote * 0.45
    couvercle.add(boucle)
  }
  const noeud = new THREE.Mesh(new THREE.SphereGeometry(s * 0.065, 16, 12), or)
  noeud.position.y = hc + s * 0.03
  couvercle.add(noeud)
  groupe.add(couvercle)

  groupe.traverse((o) => { if (o.isMesh) o.castShadow = true })
  return {groupe, couvercle, hauteur: h}
}

const creerFigurine = (url) => {
  const geometrie = new THREE.PlaneGeometry(1, 1)
  geometrie.translate(0, 0.5, 0)
  const materiau = new THREE.MeshBasicMaterial({transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, toneMapped: false})
  const plan = new THREE.Mesh(geometrie, materiau)
  plan.scale.set(HAUTEUR_FIGURINE * 0.66, HAUTEUR_FIGURINE, 1)
  new THREE.TextureLoader().load(url, (texture) => {
    if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace
    materiau.map = texture
    materiau.needsUpdate = true
    plan.scale.x = HAUTEUR_FIGURINE * texture.image.width / texture.image.height
  })
  const pivot = new THREE.Group()
  pivot.add(plan)
  return {pivot, plan}
}

const creerCadeauAma = (parent, dejaOuvert) => {
  const s = TAILLE_CADEAU
  const {groupe, couvercle, hauteur} = creerModele(0xB8232F, s)
  groupe.position.set(0, 0, RAYON)
  groupe.rotation.y = 0.3
  parent.add(groupe)

  const lueurTexture = textureLueur()
  const lueur = new THREE.Sprite(new THREE.SpriteMaterial({
    map: lueurTexture, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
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
    size: 0.05, map: lueurTexture, color: 0xffe2a8, transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  }))
  fontaine.raycast = () => {}
  groupe.add(fontaine)

  const {pivot, plan} = creerFigurine('./media/figurine-ama.webp')
  pivot.position.y = hauteur + ECART_FIGURINE
  pivot.visible = false
  groupe.add(pivot)

  const voix = new Audio('./media/voix-ama.mp3')
  voix.preload = 'auto'
  const debloquer = () => {
    voix.muted = true
    voix.play().then(() => {
      voix.pause()
      voix.currentTime = 0
      voix.muted = false
    }).catch(() => { voix.muted = false })
  }
  document.addEventListener('touchend', debloquer, {once: true})

  let ouvert = false
  let referme = false
  let debutOuverture = null
  let debutApparition = null
  let voixPrevue = false
  let voixActive = false
  const coin = new THREE.Vector3()
  const cible = new THREE.Vector3()

  const musique = (volume) => { if (window.XMAR_MUSIQUE) window.XMAR_MUSIQUE.volume = volume }

  const finVoix = () => {
    voixActive = false
    musique(VOLUME_MUSIQUE)
    ui.panneau(true)
  }

  const lireVoix = () => {
    voixPrevue = false
    voixActive = true
    ui.panneau(false)
    musique(VOLUME_MUSIQUE_VOIX)
    voix.currentTime = 0
    voix.play().catch(finVoix)
  }

  const couperVoix = () => {
    voix.pause()
    finVoix()
  }

  const refermer = () => {
    if (voixActive) {
      voix.pause()
      voixActive = false
      musique(VOLUME_MUSIQUE)
    }
    voixPrevue = false
    referme = true
    pivot.visible = false
    ui.panneau(false)
  }

  const rouvrir = () => {
    referme = false
    pivot.visible = true
    debutApparition = performance.now() / 1000
    ui.panneau(true)
  }

  const ui = creerInterfaceAma({
    onBasculerVoix: () => (voixActive ? couperVoix() : lireVoix()),
    onFermer: refermer,
  })
  voix.addEventListener('ended', finVoix)

  const poserCouvercle = (p) => {
    const haut = hauteur + s * 0.9
    if (p < 0.35) {
      const q = adoucir(p / 0.35)
      couvercle.position.set(0, hauteur + q * s * 0.9, 0)
      couvercle.rotation.set(0, 0, Math.sin(q * Math.PI) * 0.15)
    } else {
      const q = adoucir((p - 0.35) / 0.65)
      couvercle.position.set(q * s * 1.05, haut + (s * 0.05 - haut) * q + Math.sin(q * Math.PI) * s * 0.2, q * s * 0.35)
      couvercle.rotation.set(0, q * 0.6, q * 0.3)
    }
  }

  if (dejaOuvert) {
    ouvert = true
    poserCouvercle(1)
    pivot.visible = true
  }

  const ouvrir = () => {
    if (ouvert) {
      if (referme) rouvrir()
      return
    }
    ouvert = true
    voixPrevue = true
    debutOuverture = performance.now() / 1000
    noterOuvert('ama')
  }

  const sousTitre = () => {
    const duree = voix.duration || 16
    const avance = Math.min(1, voix.currentTime / duree)
    const longueurs = t.sousTitres.map((phrase) => phrase.length)
    const total = longueurs.reduce((a, b) => a + b, 0)
    let cumul = 0
    for (let i = 0; i < longueurs.length; i++) {
      cumul += longueurs[i] / total
      if (avance <= cumul) return {texte: t.sousTitres[i], avance}
    }
    return {texte: t.sousTitres[t.sousTitres.length - 1], avance}
  }

  const animer = (temps, camera) => {
    let p = 1
    if (debutOuverture !== null) {
      p = Math.min(1, (temps - debutOuverture) / DUREE_OUVERTURE)
      poserCouvercle(p)
      const q = Math.max(0, (p - 0.55) / 0.45)
      pivot.visible = q > 0
      pivot.scale.setScalar(Math.max(0.001, rebond(q)))
      if (voixPrevue && p >= 0.6) lireVoix()
      if (p === 1) debutOuverture = null
    }

    if (ouvert) {
      const force = Math.min(1, p * 2)
      lueur.material.opacity = force * (0.65 + Math.sin(temps * 2.4) * 0.15)
      lueur.scale.setScalar(s * (1.6 + force * 0.8))
      fontaine.material.opacity = force * 0.9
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

    if (debutApparition !== null) {
      const q = Math.min(1, (temps - debutApparition) / 0.5)
      pivot.scale.setScalar(Math.max(0.001, rebond(q)))
      if (q === 1) debutApparition = null
    }

    const sapinVisible = parent.visible
    if (pivot.visible) {
      pivot.position.y = hauteur + ECART_FIGURINE + Math.sin(temps * 1.6) * 0.04
      cible.copy(camera.position)
      groupe.worldToLocal(cible)
      let ecart = Math.atan2(cible.x - pivot.position.x, cible.z - pivot.position.z) - pivot.rotation.y
      ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart))
      pivot.rotation.y += ecart * 0.1
      const souffle = voixActive ? 1 + Math.abs(Math.sin(temps * 9)) * 0.015 : 1
      plan.scale.y = HAUTEUR_FIGURINE * souffle
    }

    if (pivot.visible && sapinVisible) {
      plan.updateMatrixWorld()
      coin.set(0.42, 0.95, 0)
      plan.localToWorld(coin)
      coin.project(camera)
      const devant = coin.z < 1
      ui.boutonVoix(devant, (coin.x + 1) / 2 * window.innerWidth, (1 - coin.y) / 2 * window.innerHeight, voixActive)
    } else {
      ui.boutonVoix(false)
    }

    if (voixActive) {
      const {texte, avance} = sousTitre()
      ui.sousTitres(true, texte, avance)
    } else {
      ui.sousTitres(false)
    }

    if (ouvert && !referme && sapinVisible && !voixActive && !voixPrevue) ui.panneau(true)
    if (!sapinVisible) ui.panneau(false)

    if (referme && sapinVisible) {
      coin.set(0, hauteur + 0.12, 0)
      groupe.localToWorld(coin)
      coin.project(camera)
      ui.fleche(coin.z < 1, (coin.x + 1) / 2 * window.innerWidth, (1 - coin.y) / 2 * window.innerHeight)
    } else {
      ui.fleche(false)
    }
  }

  const toucher = (raycaster) => {
    if (pivot.visible && raycaster.intersectObject(plan).length) {
      if (voixActive) couperVoix()
      else lireVoix()
      return true
    }
    if (raycaster.intersectObject(groupe, true).length) {
      ouvrir()
      return true
    }
    return false
  }

  return {animer, toucher, ouvert: () => ouvert, occupe: () => ui.occupe()}
}

export const creerCadeaux = (parent) => {
  if (window.location.search.includes('reinit')) {
    try { localStorage.removeItem(CLE_OUVERTS) } catch (e) {}
  }
  const ouverts = lireOuverts()
  const ama = creerCadeauAma(parent, ouverts.includes('ama'))

  return {
    toucher: (raycaster) => ama.toucher(raycaster),
    animer: (temps, camera) => ama.animer(temps, camera),
    message: () => (ama.ouvert() ? '' : t.toucherCadeau),
    occupe: () => ama.occupe(),
  }
}