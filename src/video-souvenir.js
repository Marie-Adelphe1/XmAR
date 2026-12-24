import {t} from './textes'

const SECONDES_EN_PLUS = 15
const LARGEUR_MAX = 720
const IMAGES_PAR_SECONDE = 30
const VOLUME_MUSIQUE = 0.25
const VOLUME_MUSIQUE_SOUS_VOIX = 0.1

const STYLES = `
.vs-cadre{position:fixed;inset:0;z-index:45;border:4px solid #B8232F;pointer-events:none}
.vs-barre{position:fixed;left:16px;right:16px;top:84px;z-index:46;display:flex;align-items:center;gap:10px;background:rgba(82,17,25,.9);color:#F6EBDD;border-radius:999px;padding:10px 16px;font-family:Nunito,system-ui,sans-serif;font-size:14px;font-weight:800}
.vs-barre i{width:12px;height:12px;border-radius:50%;background:#FF4B4B;animation:vs-clignoter 1s infinite}
.vs-barre b{flex:1;height:5px;border-radius:3px;background:rgba(246,235,221,.3);overflow:hidden}
.vs-barre b span{display:block;height:100%;width:0;background:#F3965C}
@keyframes vs-clignoter{0%,100%{opacity:1}50%{opacity:.25}}
.vs-conseil{position:fixed;left:50%;bottom:70px;z-index:46;transform:translateX(-50%);white-space:nowrap;background:rgba(246,235,221,.95);color:#521119;border-radius:999px;padding:8px 14px;font-family:Nunito,system-ui,sans-serif;font-size:13px;font-weight:800}
.vs-voile{position:fixed;inset:0;z-index:47;background:rgba(40,10,14,.55)}
.vs-feuille{position:fixed;left:0;right:0;bottom:0;top:120px;z-index:48;background:#FFFDF9;border-radius:24px 24px 0 0;padding:18px 20px 24px;color:#521119;font-family:Nunito,system-ui,sans-serif;display:flex;flex-direction:column}
.vs-feuille .haut{display:flex;justify-content:space-between;align-items:center}
.vs-feuille .haut p{margin:0;font-size:21px;font-weight:900}
.vs-feuille .haut button{width:44px;height:44px;border:none;background:#F6EBDD;border-radius:50%;font-size:22px;color:#521119}
.vs-feuille video{margin:14px auto 0;max-width:100%;flex:1;min-height:0;border-radius:16px;background:#000;box-shadow:0 6px 18px rgba(0,0,0,.2)}
.vs-feuille .principal{margin-top:14px;width:100%;min-height:54px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:17px;font-weight:900}
.vs-feuille .secondaire{margin-top:10px;width:100%;min-height:48px;border:2px solid #521119;border-radius:999px;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800}
.vs-feuille .fait{border-color:#5DBB63;color:#2B5240}
.vs-feuille .lien{margin-top:4px;width:100%;min-height:44px;border:none;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800}
`

const creer = (html) => {
  const boite = document.createElement('div')
  boite.innerHTML = html.trim()
  return boite.firstChild
}
const duree = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

let style = null

const FORMATS = ['video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
const DELAI_FINITION = 20000

const finaliser = async (blob) => {
  const mb = await import('mediabunny')
  if (!(await mb.canEncodeAudio('aac'))) {
    const {registerAacEncoder} = await import('@mediabunny/aac-encoder')
    registerAacEncoder()
  }
  const input = new mb.Input({source: new mb.BlobSource(blob), formats: mb.ALL_FORMATS})
  const output = new mb.Output({format: new mb.Mp4OutputFormat({fastStart: 'in-memory'}), target: new mb.BufferTarget()})
  const conversion = await mb.Conversion.init({input, output, video: {codec: 'avc'}, audio: {codec: 'aac'}})
  if (!conversion.isValid || conversion.discardedTracks.length) throw new Error('conversion')
  await conversion.execute()
  return new Blob([output.target.buffer], {type: 'video/mp4'})
}

const finaliserOuGarder = (blob) => Promise.race([
  finaliser(blob).catch(() => blob),
  new Promise((ok) => setTimeout(() => ok(blob), DELAI_FINITION)),
])

const formatVideo = () => FORMATS.find((f) => window.MediaRecorder && MediaRecorder.isTypeSupported(f)) || null

let contexteAudio = null
const sons = new Map()

const contexte = () => {
  if (!contexteAudio) {
    const Contexte = window.AudioContext || window.webkitAudioContext
    contexteAudio = new Contexte()
  }
  return contexteAudio
}

export const chargerSon = (url) => {
  if (!url) return Promise.resolve(null)
  if (!sons.has(url)) {
    const promesse = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((donnees) => new Promise((ok, ko) => contexte().decodeAudioData(donnees, ok, ko)))
      .catch(() => {
        sons.delete(url)
        return null
      })
    sons.set(url, promesse)
  }
  return sons.get(url)
}

const URL_MUSIQUE = './media/musique.mp3'
export const prechargerMusique = () => chargerSon(URL_MUSIQUE)

const lignes = (ctx, texte, largeur) => {
  const resultat = []
  let ligne = ''
  for (const mot of texte.split(/\s+/)) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width > largeur && ligne) {
      resultat.push(ligne)
      ligne = mot
    } else {
      ligne = essai
    }
  }
  if (ligne) resultat.push(ligne)
  return resultat.slice(0, 4)
}

const bulleArrondie = (ctx, x, y, l, h, r) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + l, y, x + l, y + h, r)
  ctx.arcTo(x + l, y + h, x, y + h, r)
  ctx.lineTo(x + 4, y + h)
  ctx.arcTo(x, y + h, x, y, 4)
  ctx.arcTo(x, y, x + l, y, r)
  ctx.closePath()
}

export const dureeVideo = (dureeVoix) => Math.ceil((Number.isFinite(dureeVoix) ? dureeVoix : 0) + SECONDES_EN_PLUS)

const DUREE_MAX = 90

export const enregistrerVideo = ({expediteur, texte, voix, voixUrl, onFin}) => {
  if (!style) {
    style = document.createElement('style')
    style.textContent = STYLES
    document.head.appendChild(style)
  }
  const source = document.getElementById('camerafeed') || document.querySelector('canvas')
  const format = formatVideo()
  if (!source || !format || !source.captureStream) return false

  const audio = contexte()
  audio.resume().catch(() => {})

  const echelle = Math.min(1, LARGEUR_MAX / source.width)
  const composite = document.createElement('canvas')
  composite.width = Math.round(source.width * echelle / 2) * 2
  composite.height = Math.round(source.height * echelle / 2) * 2
  const ctx = composite.getContext('2d')
  const u = composite.width / 390

  const dessiner = () => {
    ctx.drawImage(source, 0, 0, composite.width, composite.height)
    if (texte) {
      ctx.font = `600 ${15 * u}px Nunito, sans-serif`
      const textes = lignes(ctx, texte, composite.width - 64 * u)
      const h = (40 + textes.length * 21) * u
      ctx.fillStyle = 'rgba(246, 235, 221, 0.95)'
      bulleArrondie(ctx, 16 * u, 40 * u, composite.width - 32 * u, h, 18 * u)
      ctx.fill()
      ctx.fillStyle = '#B8232F'
      ctx.font = `800 ${12 * u}px Nunito, sans-serif`
      ctx.textBaseline = 'top'
      ctx.fillText(t.unCadeauDe(expediteur).toUpperCase(), 32 * u, 52 * u)
      ctx.fillStyle = '#521119'
      ctx.font = `600 ${15 * u}px Nunito, sans-serif`
      textes.forEach((l, i) => ctx.fillText(l, 32 * u, (72 + i * 21) * u))
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.font = `800 ${13 * u}px Nunito, sans-serif`
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)'
    ctx.shadowBlur = 4 * u
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(`XmAR · ${t.noel2026} · @XmARbyAma`, composite.width / 2, composite.height - 26 * u)
    ctx.shadowBlur = 0
    ctx.textAlign = 'left'
  }

  const cadre = creer('<div class="vs-cadre"></div>')
  const barre = creer(`<div class="vs-barre"><i></i>${t.videoEnregistrement}<b><span></span></b><em style="font-style:normal">…</em></div>`)
  const conseil = creer(`<div class="vs-conseil">${t.videoConseil}</div>`)
  document.body.append(cadre, barre, conseil)

  const musique = window.XMAR_MUSIQUE
  const musiqueJouait = musique && !musique.paused

  const lancer = async () => {
    const [tamponVoix, tamponMusique] = await Promise.all([chargerSon(voixUrl), prechargerMusique()])
    await audio.resume().catch(() => {})

    const sortie = audio.createMediaStreamDestination()
    const volumeMusique = audio.createGain()
    volumeMusique.connect(audio.destination)
    volumeMusique.connect(sortie)
    const lectures = []
    const depart = audio.currentTime + 0.05
    const dureeVoix = tamponVoix ? tamponVoix.duration : (voix && Number.isFinite(voix.duration) ? voix.duration : 0)

    if (tamponMusique) {
      if (musique) musique.pause()
      const piste = audio.createBufferSource()
      piste.buffer = tamponMusique
      piste.loop = true
      piste.connect(volumeMusique)
      const position = musique && Number.isFinite(musique.currentTime) ? musique.currentTime % tamponMusique.duration : 0
      piste.start(depart, position)
      lectures.push(piste)
    } else if (musique) {
      musique.muted = false
      musique.play().catch(() => {})
    }
    const avecVoix = !!(tamponVoix || voix)
    volumeMusique.gain.setValueAtTime(avecVoix ? VOLUME_MUSIQUE_SOUS_VOIX : VOLUME_MUSIQUE, depart)
    if (avecVoix && dureeVoix) volumeMusique.gain.setValueAtTime(VOLUME_MUSIQUE, depart + dureeVoix)

    let voixFinie = !avecVoix
    if (tamponVoix) {
      const piste = audio.createBufferSource()
      piste.buffer = tamponVoix
      piste.connect(audio.destination)
      piste.connect(sortie)
      piste.onended = () => { voixFinie = true }
      piste.start(depart)
      lectures.push(piste)
    } else if (voix) {
      voix.currentTime = 0
      voix.play().catch(() => { voixFinie = true })
      voix.addEventListener('ended', () => { voixFinie = true }, {once: true})
    }

    const total = dureeVideo(dureeVoix)
    const flux = composite.captureStream(IMAGES_PAR_SECONDE)
    sortie.stream.getAudioTracks().forEach((piste) => flux.addTrack(piste))
    const morceaux = []
    const enregistreur = new MediaRecorder(flux, {mimeType: format, videoBitsPerSecond: 3_000_000})
    enregistreur.addEventListener('dataavailable', (e) => { if (e.data.size) morceaux.push(e.data) })

    window.XMAR_APRES_RENDU = window.XMAR_APRES_RENDU || []
    window.XMAR_APRES_RENDU.push(dessiner)

    const debut = performance.now()
    let finVoix = null
    enregistreur.start(500)
    const minuteur = setInterval(() => {
      const ecoule = (performance.now() - debut) / 1000
      if (voixFinie && finVoix === null) finVoix = ecoule
      const fin = Math.max(total, finVoix === null ? total : finVoix + SECONDES_EN_PLUS)
      barre.querySelector('b span').style.width = `${Math.min(100, ecoule / fin * 100)}%`
      barre.querySelector('em').textContent = `${duree(Math.min(ecoule, fin))} / ${duree(fin)}`
      if ((ecoule >= fin && voixFinie) || ecoule >= DUREE_MAX) arreter()
    }, 250)

    const arreter = () => {
      clearInterval(minuteur)
      if (enregistreur.state !== 'inactive') enregistreur.stop()
    }

    enregistreur.addEventListener('stop', async () => {
      window.XMAR_APRES_RENDU = window.XMAR_APRES_RENDU.filter((r) => r !== dessiner)
      lectures.forEach((piste) => { try { piste.stop() } catch (e) {} })
      volumeMusique.disconnect()
      if (voix && !tamponVoix) voix.pause()
      cadre.remove()
      conseil.remove()
      barre.innerHTML = `<i></i>${t.videoPreparation}`
      if (musique) {
        musique.volume = VOLUME_MUSIQUE
        if (tamponMusique && musiqueJouait) musique.play().catch(() => {})
      }
      const brut = new Blob(morceaux, {type: format.split(';')[0]})
      const video = brut.type === 'video/mp4' ? await finaliserOuGarder(brut) : brut
      barre.remove()
      const extension = video.type === 'video/mp4' ? 'mp4' : 'webm'
      const nom = `xmar-${expediteur.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}.${extension}`
      const fichier = new File([video], nom, {type: video.type})
      montrerVideo(fichier, onFin)
    })
  }

  lancer().catch(() => {
    cadre.remove()
    barre.remove()
    conseil.remove()
    onFin(false)
  })
  return true
}

const montrerVideo = (fichier, onFin) => {
  const url = URL.createObjectURL(fichier)
  const voile = creer('<div class="vs-voile"></div>')
  const feuille = creer(`<div class="vs-feuille" role="dialog">
    <div class="haut"><p>${t.videoPrete}</p><button type="button" aria-label="${t.fermer}">×</button></div>
    <video src="${url}" controls playsinline></video>
    <button type="button" class="principal" data-action="enregistrer">${t.videoEnregistrer}</button>
    <button type="button" class="secondaire" data-action="partager">${t.videoPartager}</button>
    <button type="button" class="lien" data-action="termine">${t.termine}</button>
  </div>`)
  document.body.append(voile, feuille)
  let gardee = false

  const telecharger = () => {
    const lien = document.createElement('a')
    lien.href = url
    lien.download = fichier.name
    document.body.appendChild(lien)
    lien.click()
    lien.remove()
  }
  const marquer = (bouton) => {
    gardee = true
    bouton.classList.add('fait')
  }

  feuille.querySelector('[data-action=enregistrer]').addEventListener('click', async (event) => {
    const bouton = event.currentTarget
    if (navigator.canShare && navigator.canShare({files: [fichier]})) {
      try {
        await navigator.share({files: [fichier]})
        return marquer(bouton)
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    telecharger()
    marquer(bouton)
  })
  feuille.querySelector('[data-action=partager]').addEventListener('click', async (event) => {
    const bouton = event.currentTarget
    try {
      await navigator.share({files: [fichier], text: t.videoTextePartageXmAR})
      marquer(bouton)
    } catch (e) {
      if (e?.name !== 'AbortError') {
        telecharger()
        marquer(bouton)
      }
    }
  })
  const fermer = () => {
    voile.remove()
    feuille.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    onFin(gardee)
  }
  feuille.querySelector('[data-action=termine]').addEventListener('click', fermer)
  feuille.querySelector('.haut button').addEventListener('click', fermer)
}
