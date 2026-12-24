import * as THREE from 'three'
import {t} from './textes'
import {appeler, cleAppareil} from './serveur'
import {enAttente, enregistrer, joursAvant, rubanPour} from './mes-cadeaux'
import {angleVers, creerEclat, creerModele, rebond} from './modele-cadeau'
import {aDeLaTransparence, creerFigurine3D, creerRotation} from './figurine3d'
import {chargerSon, dureeVideo, enregistrerVideo, prechargerMusique} from './video-souvenir'

const DUREE_OUVERTURE = 1.6
const LARGEUR_POLAROID = 0.62
const HAUTEUR_FIGURINE = 0.95
const VOLUME_MUSIQUE = 0.25
const VOLUME_MUSIQUE_VOIX = 0.05

const chargerImage = (url) => new Promise((resoudre, rejeter) => {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => resoudre(image)
  image.onerror = rejeter
  image.src = url
})

const dessinerPolaroid = (image) => {
  const toile = document.createElement('canvas')
  toile.width = 512
  toile.height = 600
  const ctx = toile.getContext('2d')
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, 512, 600)
  const cote = 472
  const echelle = Math.max(cote / image.width, cote / image.height)
  const l = image.width * echelle
  const h = image.height * echelle
  ctx.save()
  ctx.beginPath()
  ctx.rect(20, 20, cote, cote)
  ctx.clip()
  ctx.drawImage(image, 20 + (cote - l) / 2, 20 + (cote - h) / 2, l, h)
  ctx.restore()
  ctx.fillStyle = 'rgba(82, 17, 25, 0.45)'
  ctx.font = '700 18px Nunito, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('@XmARbyAma', 490, 580)
  return toile
}

const lignes = (ctx, texte, largeur) => {
  const mots = texte.split(/\s+/)
  const resultat = []
  let ligne = ''
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width > largeur && ligne) {
      resultat.push(ligne)
      ligne = mot
    } else {
      ligne = essai
    }
  }
  if (ligne) resultat.push(ligne)
  return resultat
}

const carteSouvenir = async (cadeau, contenu, images) => {
  const toile = document.createElement('canvas')
  toile.width = 1080
  toile.height = 1350
  const ctx = toile.getContext('2d')
  ctx.fillStyle = '#FFFDF9'
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = cadeau.couleur
  ctx.fillRect(0, 0, 1080, 18)
  ctx.fillStyle = '#B8232F'
  ctx.textAlign = 'center'
  ctx.font = '800 34px Nunito, sans-serif'
  ctx.fillText(t.noel2026.toUpperCase(), 540, 120)
  ctx.fillStyle = '#521119'
  ctx.font = '900 68px Nunito, sans-serif'
  ctx.fillText(t.unCadeauDe(cadeau.expediteur), 540, 205)

  let y = 260
  if (images.length) {
    const largeur = images.length === 1 ? 560 : 440
    const positions = images.length === 1 ? [[540, -2]] : [[300, -5], [780, 4]]
    images.forEach((image, i) => {
      const polaroid = dessinerPolaroid(image)
      const [x, angle] = positions[i]
      ctx.save()
      ctx.translate(x, y + largeur * 600 / 512 / 2)
      ctx.rotate(angle * Math.PI / 180)
      ctx.shadowColor = 'rgba(0, 0, 0, 0.18)'
      ctx.shadowBlur = 24
      ctx.drawImage(polaroid, -largeur / 2, -largeur * 600 / 512 / 2, largeur, largeur * 600 / 512)
      ctx.restore()
    })
    y += (images.length === 1 ? 560 : 440) * 600 / 512 + 70
  } else {
    y += 60
  }

  if (contenu.texte) {
    ctx.fillStyle = '#521119'
    ctx.font = '600 42px Nunito, sans-serif'
    const texteLignes = lignes(ctx, `« ${contenu.texte} »`, 880).slice(0, 8)
    texteLignes.forEach((l, i) => ctx.fillText(l, 540, y + i * 58))
    y += texteLignes.length * 58 + 30
  }
  ctx.fillStyle = '#6A1E28'
  ctx.font = '700 36px Nunito, sans-serif'
  ctx.fillText(`— ${cadeau.expediteur}`, 540, Math.min(y + 20, 1230))
  ctx.fillStyle = 'rgba(82, 17, 25, 0.5)'
  ctx.font = '700 26px Nunito, sans-serif'
  ctx.fillText('@XmARbyAma', 540, 1310)
  return new Promise((resoudre) => toile.toBlob(resoudre, 'image/png'))
}

const versWav = async (blob) => {
  const Contexte = window.AudioContext || window.webkitAudioContext
  const contexte = new Contexte()
  try {
    const son = await contexte.decodeAudioData(await blob.arrayBuffer())
    const frequence = Math.min(son.sampleRate, 24000)
    const hors = new OfflineAudioContext(1, Math.ceil(son.duration * frequence), frequence)
    const source = hors.createBufferSource()
    source.buffer = son
    source.connect(hors.destination)
    source.start()
    const rendu = await hors.startRendering()
    const donnees = rendu.getChannelData(0)
    const tampon = new ArrayBuffer(44 + donnees.length * 2)
    const vue = new DataView(tampon)
    const ecrire = (position, texte) => [...texte].forEach((c, i) => vue.setUint8(position + i, c.charCodeAt(0)))
    ecrire(0, 'RIFF')
    vue.setUint32(4, 36 + donnees.length * 2, true)
    ecrire(8, 'WAVE')
    ecrire(12, 'fmt ')
    vue.setUint32(16, 16, true)
    vue.setUint16(20, 1, true)
    vue.setUint16(22, 1, true)
    vue.setUint32(24, frequence, true)
    vue.setUint32(28, frequence * 2, true)
    vue.setUint16(32, 2, true)
    vue.setUint16(34, 16, true)
    ecrire(36, 'data')
    vue.setUint32(40, donnees.length * 2, true)
    for (let i = 0; i < donnees.length; i++) {
      const v = Math.max(-1, Math.min(1, donnees[i]))
      vue.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true)
    }
    return new Blob([tampon], {type: 'audio/wav'})
  } finally {
    contexte.close().catch(() => {})
  }
}

const creerEtiquette = () => {
  const toile = document.createElement('canvas')
  toile.width = 256
  toile.height = 112
  const ctx = toile.getContext('2d')
  ctx.fillStyle = '#FFFDF9'
  ctx.strokeStyle = '#D9A441'
  ctx.lineWidth = 6
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(6, 6, 244, 100, 22)
  else ctx.rect(6, 6, 244, 100)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#B8232F'
  ctx.font = '900 48px Nunito, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(t.etiquette25, 128, 58)
  const texture = new THREE.CanvasTexture(toile)
  if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace
  const etiquette = new THREE.Sprite(new THREE.SpriteMaterial({map: texture, toneMapped: false}))
  etiquette.scale.set(0.3, 0.13, 1)
  return etiquette
}

const nomFichier = (texte) => texte.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'cadeau'

export const creerCadeauRecu = ({cadeau, parent, ui, lecteur, place, onOuverture}) => {
  const s = place.taille
  const {groupe, hauteur, poserCouvercle} = creerModele(new THREE.Color(cadeau.couleur), new THREE.Color(rubanPour(cadeau.couleur)), s)
  groupe.position.set(Math.sin(place.angle) * place.rayon, 0, Math.cos(place.angle) * place.rayon)
  groupe.rotation.y = place.angle + place.rotation
  parent.add(groupe)
  const eclat = creerEclat(groupe, hauteur, s)

  const etiquette = creerEtiquette()
  etiquette.position.y = hauteur + 0.16
  etiquette.material.rotation = -0.1
  etiquette.visible = false
  groupe.add(etiquette)

  const pivot = new THREE.Group()
  pivot.position.y = hauteur + 0.25
  pivot.visible = false
  groupe.add(pivot)

  let ouvert = !!cadeau.ouvert
  let enCours = false
  let affiche = false
  let debutOuverture = null
  let debutApparition = null
  let contenu = null
  let images = []
  const cible = new THREE.Vector3()
  const rotation = creerRotation()

  if (ouvert) poserCouvercle(1)

  const musique = (volume) => { if (window.XMAR_MUSIQUE) window.XMAR_MUSIQUE.volume = volume }

  let dureeVoix = 0
  const longueurVoix = () => (Number.isFinite(lecteur.duration) && lecteur.duration > 0 ? lecteur.duration : dureeVoix)
  const majLecture = () => ui.lecture(!lecteur.paused, lecteur.currentTime, longueurVoix())
  const surFin = () => { musique(VOLUME_MUSIQUE); majLecture() }

  const basculerVoix = () => {
    if (!contenu?.voix) return
    if (lecteur.paused) {
      if (lecteur.ended) lecteur.currentTime = 0
      musique(VOLUME_MUSIQUE_VOIX)
      lecteur.play().catch(() => {})
    } else {
      lecteur.pause()
      musique(VOLUME_MUSIQUE)
    }
    majLecture()
  }

  const fermer = () => {
    if (!affiche) return
    affiche = false
    lecteur.pause()
    lecteur.removeEventListener('ended', surFin)
    musique(VOLUME_MUSIQUE)
    pivot.visible = false
    ui.cacher()
  }

  const enregistrerFichier = async (fichier) => {
    if (navigator.canShare && navigator.canShare({files: [fichier]})) {
      try {
        await navigator.share({files: [fichier]})
        return true
      } catch (e) {
        if (e?.name === 'AbortError') return false
      }
    }
    try {
      const lien = document.createElement('a')
      lien.href = URL.createObjectURL(fichier)
      lien.download = fichier.name
      document.body.appendChild(lien)
      lien.click()
      lien.remove()
      setTimeout(() => URL.revokeObjectURL(lien.href), 10000)
      return true
    } catch (e) {
      return false
    }
  }

  const telecharger = async () => {
    ui.toast(t.preparationTelechargement)
    const fichiers = []
    try {
      const carte = await carteSouvenir(cadeau, contenu, images)
      if (carte) fichiers.push({libelle: t.enregistrerCarte, fichier: new File([carte], `xmar-${nomFichier(cadeau.expediteur)}.png`, {type: 'image/png'})})
      if (contenu.voix) {
        const original = await (await fetch(contenu.voix)).blob()
        let blob = original
        let extension = 'wav'
        try {
          blob = await versWav(original)
        } catch (e) {
          extension = ((original.type.split(';')[0] || 'audio/webm').split('/')[1] || 'webm').replace('mpeg', 'mp3').replace('mp4', 'm4a').replace('webm', 'weba')
        }
        if (blob.size) fichiers.push({libelle: t.enregistrerVoix, fichier: new File([blob], `xmar-${nomFichier(cadeau.expediteur)}-voix.${extension}`, {type: blob.type.split(';')[0] || 'audio/webm'})})
      }
    } catch (e) {}
    if (!fichiers.length) return ui.toast(t.telechargementImpossible)

    ui.fichiersPrets(
      fichiers.map(({libelle, fichier}) => ({libelle, enregistrer: () => enregistrerFichier(fichier)})),
      (enregistres) => { if (enregistres) marquerTelecharge() },
    )
  }

  let enregistrement = false

  const marquerTelecharge = async () => {
    const reponse = await appeler('telecharger-cadeau', {id: cadeau.id, appareil: cleAppareil()}).catch(() => null)
    if (reponse?.ok) {
      cadeau.lectures_restantes = 0
      enregistrer({id: cadeau.id, lectures_restantes: 0, ouvert: true})
      ui.lectures(0, true)
      ui.toast(t.telechargeOk)
    }
  }

  const video = () => {
    ui.cacher()
    lecteur.pause()
    enregistrement = true
    const lance = enregistrerVideo({
      expediteur: cadeau.expediteur,
      texte: contenu.texte,
      voix: contenu.voix ? lecteur : null,
      voixUrl: contenu.voix || null,
      onFin: (gardee) => {
        enregistrement = false
        ui.montrer(cadeau, contenu, rappelsPanneau)
        ui.lectures(cadeau.lectures_restantes)
        majLecture()
        if (gardee) marquerTelecharge()
      },
    })
    if (!lance) {
      enregistrement = false
      ui.montrer(cadeau, contenu, rappelsPanneau)
      ui.toast(t.videoImpossible)
    }
  }

  const rappelsPanneau = {
    fermer: () => fermer(),
    lecture: () => basculerVoix(),
    telecharger: () => telecharger(),
    video,
    dureeVideo: () => dureeVideo(contenu?.voix ? longueurVoix() : 0),
  }

  const afficher = async (donnees) => {
    contenu = donnees
    images = []
    for (const url of donnees.photos || []) {
      try { images.push(await chargerImage(url)) } catch (e) {}
    }
    pivot.clear()
    images.forEach((image, i) => {
      const decalage = images.length === 1 ? 0 : (i ? 0.42 : -0.42)
      if (aDeLaTransparence(image)) {
        const {groupe: figurine} = creerFigurine3D(image, HAUTEUR_FIGURINE, [t.de(cadeau.expediteur), t.noel2026, '@XmARbyAma'])
        figurine.position.set(decalage, 0, i ? -0.03 : 0)
        pivot.add(figurine)
        return
      }
      const texture = new THREE.CanvasTexture(dessinerPolaroid(image))
      if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace
      const plan = new THREE.Mesh(
        new THREE.PlaneGeometry(LARGEUR_POLAROID, LARGEUR_POLAROID * 600 / 512),
        new THREE.MeshBasicMaterial({map: texture, side: THREE.DoubleSide, toneMapped: false}),
      )
      plan.position.set(decalage, LARGEUR_POLAROID * 600 / 512 / 2, i ? -0.02 : 0)
      plan.rotation.z = images.length === 1 ? -0.04 : (i ? 0.1 : -0.1)
      pivot.add(plan)
    })
    pivot.visible = images.length > 0
    if (images.some(aDeLaTransparence)) ui.toast(t.glisserTourner)
    debutApparition = performance.now() / 1000
    affiche = true

    ui.montrer(cadeau, contenu, rappelsPanneau)
    ui.lectures(cadeau.lectures_restantes)
    prechargerMusique()
    if (contenu.voix) {
      dureeVoix = 0
      chargerSon(contenu.voix).then((tampon) => { if (tampon) dureeVoix = tampon.duration })
      lecteur.src = contenu.voix
      lecteur.addEventListener('ended', surFin)
      ui.lecture(false, 0, 0)
      lecteur.onloadedmetadata = majLecture
      lecteur.ontimeupdate = majLecture
      musique(VOLUME_MUSIQUE_VOIX)
      lecteur.play().then(majLecture).catch(() => { musique(VOLUME_MUSIQUE); majLecture() })
    }
  }

  const ouvrir = async () => {
    if (enCours || affiche) return
    if (cadeau.lectures_restantes <= 0) return ui.toast(t.souvenir(cadeau.expediteur))
    if (!ouvert && enAttente(cadeau)) return ui.toast(t.patience(cadeau.expediteur, joursAvant(cadeau.ouvrir_le)))
    onOuverture()
    enCours = true
    if (!ouvert) debutOuverture = performance.now() / 1000
    const reponse = await appeler('lire-cadeau', {id: cadeau.id, appareil: cleAppareil()}).catch(() => null)
    enCours = false
    if (reponse?.statut === 425) {
      debutOuverture = null
      if (!ouvert) poserCouvercle(0)
      cadeau.ouvrir_le = reponse.donnees.ouvrir_le
      enregistrer({id: cadeau.id, ouvrir_le: cadeau.ouvrir_le})
      return ui.toast(t.patience(cadeau.expediteur, joursAvant(cadeau.ouvrir_le)))
    }
    ouvert = true
    cadeau.ouvert = true
    if (reponse?.statut === 410) {
      cadeau.lectures_restantes = 0
      enregistrer({id: cadeau.id, lectures_restantes: 0, ouvert: true})
      return ui.toast(t.souvenir(cadeau.expediteur))
    }
    if (!reponse?.ok) return ui.toast(t.lectureImpossible)
    cadeau.lectures_restantes = reponse.donnees.lectures_restantes
    enregistrer({id: cadeau.id, lectures_restantes: cadeau.lectures_restantes, ouvert: true})
    afficher(reponse.donnees)
  }

  const animer = (temps, camera) => {
    if (debutOuverture !== null) {
      const p = Math.min(1, (temps - debutOuverture) / DUREE_OUVERTURE)
      poserCouvercle(p)
      if (p === 1) debutOuverture = null
    }
    const attente = !ouvert && enAttente(cadeau)
    etiquette.visible = attente
    if (attente) etiquette.position.y = hauteur + 0.16 + Math.sin(temps * 2) * 0.015
    eclat(temps, affiche ? 1 : (!ouvert && cadeau.lectures_restantes > 0 ? (attente ? 0.15 : 0.35) : 0))
    if (pivot.visible) {
      if (debutApparition !== null) {
        const q = Math.min(1, (temps - debutApparition) / 0.5)
        pivot.scale.setScalar(Math.max(0.001, rebond(q)))
        if (q === 1) debutApparition = null
      }
      pivot.position.y = hauteur + 0.25 + Math.sin(temps * 1.6) * 0.04
      if (enregistrement) rotation.glisser(0.6)
      rotation.appliquer(pivot, angleVers(pivot, groupe, camera, cible))
    }
  }

  const toucher = (raycaster) => {
    if (pivot.visible && raycaster.intersectObject(pivot, true).length) return true
    if (raycaster.intersectObject(groupe, true).length) {
      ouvrir()
      return true
    }
    return false
  }

  return {id: cadeau.id, cadeau, groupe, hauteur, animer, toucher, fermer, ouvrir, affiche: () => affiche, glisser: rotation.glisser}
}
