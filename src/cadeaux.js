import * as THREE from 'three'
import {creerInterfaceAma} from './ama'
import {creerInterfaceCadeaux} from './interface-cadeaux'
import {creerCadeauRecu} from './cadeau-recu'
import {aOuvrir, enAttente, lireListe, nouveau, synchroniser} from './mes-cadeaux'
import {angleVers, creerEclat, creerModele, rebond, versEcran} from './modele-cadeau'
import {chargerImage, creerFigurine3D, creerRotation} from './figurine3d'
import {t} from './textes'

const TAILLE_CADEAU = 0.6
const RAYON = 1.45
const DUREE_OUVERTURE = 1.6
const HAUTEUR_FIGURINE = 1.4
const ECART_FIGURINE = 0.3
const VOLUME_MUSIQUE = 0.25
const VOLUME_MUSIQUE_VOIX = 0.05
const CLE_OUVERTS = 'xmar-ouverts'
const MAX_SOUS_LE_SAPIN = 30
const RANGEES = [{rayon: 1.45, nombre: 9}, {rayon: 2.05, nombre: 12}, {rayon: 2.6, nombre: 14}]

const lireOuverts = () => {
  try { return JSON.parse(localStorage.getItem(CLE_OUVERTS) || '[]') } catch (e) { return [] }
}
const noterOuvert = (id) => {
  try {
    const ouverts = lireOuverts()
    if (!ouverts.includes(id)) localStorage.setItem(CLE_OUVERTS, JSON.stringify([...ouverts, id]))
  } catch (e) {}
}

const hachage = (texte) => [...texte].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

const places = (nombre) => {
  const resultat = []
  for (const {rayon, nombre: capacite} of RANGEES) {
    const pas = (Math.PI * 2) / (capacite + 1)
    for (let k = 1; k <= capacite && resultat.length < nombre; k++) {
      const cote = k % 2 ? 1 : -1
      const angle = cote * Math.ceil(k / 2) * pas + (rayon > RAYON ? pas / 2 : 0)
      resultat.push({rayon, angle})
    }
    if (resultat.length >= nombre) break
  }
  return resultat
}

const creerCadeauAma = (parent, dejaOuvert, onOuverture) => {
  const s = TAILLE_CADEAU
  const {groupe, hauteur, poserCouvercle} = creerModele(0xB8232F, 0xD9A441, s)
  groupe.position.set(0, 0, RAYON)
  groupe.rotation.y = 0.3
  parent.add(groupe)
  const eclat = creerEclat(groupe, hauteur, s)

  const pivot = new THREE.Group()
  pivot.position.y = hauteur + ECART_FIGURINE
  pivot.visible = false
  groupe.add(pivot)
  let figurine = null
  let largeurFigurine = HAUTEUR_FIGURINE * 0.66
  const rotation = creerRotation()
  chargerImage('./media/figurine-ama.webp').then((image) => {
    const resultat = creerFigurine3D(image, HAUTEUR_FIGURINE, ['Ama', t.noel2026, '@XmARbyAma'])
    figurine = resultat.groupe
    largeurFigurine = resultat.largeur
    pivot.add(figurine)
  }).catch(() => {})

  const voix = new Audio('./media/voix-ama.mp3')
  voix.preload = 'auto'
  document.addEventListener('touchend', () => {
    voix.muted = true
    voix.play().then(() => {
      voix.pause()
      voix.currentTime = 0
      voix.muted = false
    }).catch(() => { voix.muted = false })
  }, {once: true})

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
    if (!ouvert) return
    referme = true
    pivot.visible = false
    ui.panneau(false)
  }

  const rouvrir = () => {
    onOuverture()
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
    onOuverture()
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

  const animer = (temps, camera, sapinVisible) => {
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
    if (debutApparition !== null) {
      const q = Math.min(1, (temps - debutApparition) / 0.5)
      pivot.scale.setScalar(Math.max(0.001, rebond(q)))
      if (q === 1) debutApparition = null
    }
    eclat(temps, ouvert ? Math.min(1, p * 2) : 0)

    if (pivot.visible) {
      pivot.position.y = hauteur + ECART_FIGURINE + Math.sin(temps * 1.6) * 0.04
      rotation.appliquer(pivot, angleVers(pivot, groupe, camera, cible))
      if (figurine) figurine.scale.y = voixActive ? 1 + Math.abs(Math.sin(temps * 9)) * 0.015 : 1
    }

    if (pivot.visible && sapinVisible) {
      pivot.updateMatrixWorld()
      const ecran = versEcran(pivot.localToWorld(coin.set(largeurFigurine * 0.42, HAUTEUR_FIGURINE * 0.95, 0)), camera)
      ui.boutonVoix(ecran.visible, ecran.x, ecran.y, voixActive)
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
  }

  const pointeFleche = (camera) => {
    if (!referme) return null
    return versEcran(groupe.localToWorld(coin.set(0, hauteur + 0.12, 0)), camera)
  }

  const toucher = (raycaster) => {
    if (pivot.visible && raycaster.intersectObject(pivot, true).length) return true
    if (raycaster.intersectObject(groupe, true).length) {
      ouvrir()
      return true
    }
    return false
  }

  return {
    animer, toucher, refermer, pointeFleche, glisser: rotation.glisser,
    ouvert: () => ouvert,
    actif: () => ouvert && !referme,
    occupe: () => ui.occupe(),
  }
}

export const creerCadeaux = (parent) => {
  if (window.location.search.includes('reinit')) {
    try { localStorage.removeItem(CLE_OUVERTS) } catch (e) {}
  }

  const ui = creerInterfaceCadeaux()
  const lecteur = new Audio()
  lecteur.crossOrigin = 'anonymous'
  document.addEventListener('touchend', () => {
    lecteur.muted = true
    lecteur.play().catch(() => {}).finally(() => {
      lecteur.pause()
      lecteur.muted = false
    })
  }, {once: true})

  let recus = []
  let cible = nouveau.lire()
  const point = new THREE.Vector3()

  const fermerTout = (sauf) => {
    if (sauf !== 'ama') ama.refermer()
    recus.forEach((r) => { if (r !== sauf) r.fermer() })
  }

  const ama = creerCadeauAma(parent, lireOuverts().includes('ama'), () => fermerTout('ama'))

  const devant = (c) => aOuvrir(c) || (!c.ouvert && enAttente(c))

  const construire = (liste) => {
    recus.forEach((r) => {
      r.fermer()
      parent.remove(r.groupe)
    })
    const tries = [...liste]
      .sort((a, b) => (devant(b) - devant(a)) || String(b.recu_le).localeCompare(String(a.recu_le)))
      .slice(0, MAX_SOUS_LE_SAPIN)
    const emplacements = places(tries.length)
    recus = tries.map((cadeau, i) => {
      const h = hachage(cadeau.id)
      const recu = creerCadeauRecu({
        cadeau,
        parent,
        ui,
        lecteur,
        place: {...emplacements[i], taille: 0.48 + (h % 5) * 0.035, rotation: ((h >> 3) % 60 - 30) / 100},
        onOuverture: () => {
          fermerTout(recu)
          if (cible === cadeau.id) {
            cible = null
            nouveau.ecrire(null)
          }
        },
      })
      return recu
    })
  }

  const ouvrirListe = () => {
    const liste = lireListe().map((c) => ({...c, aOuvrir: aOuvrir(c), enAttente: !c.ouvert && enAttente(c)}))
    ui.liste(liste, (id) => {
      cible = id
      fermerTout()
    })
  }

  let departX = null
  document.addEventListener('touchstart', (event) => {
    departX = event.touches.length === 1 && event.target.tagName === 'CANVAS' ? event.touches[0].clientX : null
  }, {passive: true, capture: true})
  document.addEventListener('touchmove', (event) => {
    if (departX === null || event.touches.length !== 1) return
    const x = event.touches[0].clientX
    const dx = x - departX
    departX = x
    if (ama.actif()) ama.glisser(dx)
    else recus.find((r) => r.affiche())?.glisser(dx)
  }, {passive: true, capture: true})

  construire(lireListe())
  synchroniser().then((liste) => {
    const actuels = new Set(recus.map((r) => r.id))
    if (liste.length !== actuels.size || liste.some((c) => !actuels.has(c.id))) construire(liste)
  })

  return {
    toucher: (raycaster) => {
      if (ama.toucher(raycaster)) return true
      for (const recu of recus) if (recu.toucher(raycaster)) return true
      return false
    },

    animer: (temps, camera) => {
      const sapinVisible = parent.visible
      ama.animer(temps, camera, sapinVisible)
      recus.forEach((r) => r.animer(temps, camera))

      const liste = lireListe()
      const nbAOuvrir = liste.filter(aOuvrir).length
      ui.compteur(sapinVisible ? nbAOuvrir : 0, sapinVisible ? liste.length : 0, ouvrirListe)

      let fleche = null
      const visee = cible && recus.find((r) => r.id === cible)
      if (sapinVisible && visee && !visee.affiche()) {
        visee.groupe.updateMatrixWorld()
        fleche = versEcran(visee.groupe.localToWorld(point.set(0, visee.hauteur + 0.25, 0)), camera)
      } else if (sapinVisible) {
        fleche = ama.pointeFleche(camera)
      }
      ui.fleche(!!fleche?.visible, fleche?.x, fleche?.y)
    },

    message: () => {
      const occupe = ama.occupe() || ui.occupe() || ama.actif() || recus.some((r) => r.affiche())
      if (occupe) return ''
      return !ama.ouvert() || lireListe().some(aOuvrir) ? t.toucherCadeau : ''
    },

    occupe: () => ama.occupe() || ui.occupe(),
  }
}
