import {t, langue} from './textes'
import {appeler, envoyerFichier} from './serveur'
import {detourer, prechargerDetourage} from './detourage'

const DUREE_MAX_VOIX = 60
const PHOTOS_MAX = 2
const TEXTE_MAX = 300
const PRENOM_MAX = 40
const COTE_PHOTO = 1200
const CLE_PRENOM = 'xmar-prenom'

const avantNoel = () => Date.now() < Date.UTC(new Date().getUTCFullYear(), 11, 24, 23)

const STYLES = `
.of-voile{position:fixed;inset:0;z-index:30;background:rgba(40,10,14,.45)}
.of-feuille{position:fixed;left:0;right:0;top:84px;bottom:0;z-index:31;background:#FFFDF9;border-radius:24px 24px 0 0;box-shadow:0 -6px 20px rgba(0,0,0,.25);color:#521119;font-family:Nunito,system-ui,sans-serif;display:flex;flex-direction:column}
.of-feuille.basse{top:176px}
.of-entete{display:flex;justify-content:space-between;align-items:center;padding:18px 20px 6px}
.of-entete p{margin:0;font-size:21px;font-weight:900}
.of-fermer{width:44px;height:44px;border:none;background:#F6EBDD;border-radius:50%;font-size:22px;color:#521119}
.of-corps{flex:1;overflow-y:auto;padding:0 20px 16px}
.of-pied{padding:12px 20px 22px;border-top:1px solid #F0E2D6}
.of-principal{width:100%;min-height:54px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:17px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:10px}
.of-principal:disabled{background:#D9B8A8}
.of-secondaire{margin-top:10px;width:100%;min-height:48px;border:2px solid #521119;border-radius:999px;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px}
.of-label{display:block;margin-top:6px;font-size:13px;font-weight:800}
.of-label em,.of-carte h3 em{font-style:normal;font-weight:700;font-size:12px;color:#B26C4D}
.of-champ{display:block;width:100%;box-sizing:border-box;margin-top:5px;border:2px solid #E8D6C8;border-radius:14px;background:#fff;padding:11px 14px;font-family:inherit;font-size:16px;color:#521119}
.of-intro{margin:14px 0 0;font-size:14px;line-height:1.45;color:#6A1E28}
.of-carte{margin-top:12px;background:#fff;border:2px solid #E8D6C8;border-radius:18px;padding:12px 14px}
.of-carte.rec{border-color:#B8232F}
.of-carte h3{margin:0;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:900}
.of-ligne{display:flex;align-items:center;gap:10px;margin-top:10px}
.of-rond{flex:none;width:44px;height:44px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;padding:0}
.of-stop{width:60px;height:60px;background:#B8232F;animation:of-pulse 1.4s infinite}
@keyframes of-pulse{0%,100%{box-shadow:0 0 0 0 rgba(184,35,47,.45)}50%{box-shadow:0 0 0 14px rgba(184,35,47,0)}}
.of-onde{flex:1;display:flex;align-items:center;gap:3px;height:30px}
.of-onde span{flex:1;border-radius:2px;background:#B8232F;height:6px;transition:height .08s}
.of-enregistrer{margin-top:10px;width:100%;min-height:52px;border:2px dashed #D9B8A8;border-radius:14px;background:#FFFDF9;color:#521119;font-family:inherit;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px}
.of-enregistrer i{width:26px;height:26px;border-radius:50%;background:#B8232F;display:block}
.of-etat{margin:10px 0 0;display:flex;justify-content:space-between;font-size:13px;font-weight:800}
.of-photos{display:flex;gap:12px;margin-top:12px;align-items:flex-start}
.of-photo{display:flex;flex-direction:column;gap:8px;width:104px}
.of-forme{display:flex;gap:2px;padding:2px;border-radius:999px;background:#F6EBDD}
.of-forme button{flex:1;min-height:40px;border:none;border-radius:999px;background:transparent;color:#521119;font-family:inherit;font-size:12px;font-weight:900;padding:0}
.of-forme button[aria-pressed=true]{background:#521119;color:#F6EBDD}
.of-vignette{position:relative;width:104px;height:120px;border-radius:14px;background:#F6EBDD center/cover no-repeat}
.of-vignette span{position:absolute;left:6px;bottom:6px;background:rgba(82,17,25,.85);color:#F6EBDD;font-size:10px;font-weight:800;padding:3px 7px;border-radius:999px}
.of-vignette.encours{background-size:contain;opacity:.6}
.of-vignette.figurine{background-size:contain;background-color:#EEF3EC}
.of-vignette button{position:absolute;right:-6px;top:-6px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:#521119;color:#fff;font-size:14px;line-height:1;padding:0}
.of-ajouter{width:104px;height:120px;border:2px dashed #D9B8A8;border-radius:14px;background:#FFFDF9;color:#521119;font-family:inherit;font-size:13px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.of-ajouter b{font-size:28px;line-height:1}
.of-choix{position:fixed;inset:0;z-index:40;background:rgba(40,10,14,.45);display:flex;align-items:flex-end}
.of-choix div{width:100%;background:#FFFDF9;border-radius:22px 22px 0 0;padding:16px 20px 26px;box-sizing:border-box}
.of-choix button{width:100%;min-height:54px;margin-top:10px;border:2px solid #521119;border-radius:999px;background:transparent;color:#521119;font-family:Nunito,system-ui,sans-serif;font-size:16px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px}
.of-choix button.principal{border:none;background:#521119;color:#F6EBDD}
.of-choix button.annuler{border:none;min-height:44px}
.of-astuce{margin:8px 0 0;font-size:12px;line-height:1.4;color:#6A1E28}
.of-compteur{margin:4px 0 0;text-align:right;font-size:12px;color:#B26C4D}
.of-quand{display:flex;gap:8px;margin-top:10px}
.of-quand button{flex:1;min-height:48px;border:2px solid #E8D6C8;border-radius:14px;background:#FFFDF9;color:#521119;font-family:inherit;font-size:14px;font-weight:800}
.of-quand button.choisi{border-color:#521119;background:#F6EBDD;font-weight:900}
.of-note{margin:14px 0 0;font-size:12px;line-height:1.45;color:#6A1E28}
.of-erreur{margin:0 0 10px;font-size:14px;font-weight:700;color:#B8232F;text-align:center}
.of-centre{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 32px;text-align:center}
.of-paquet{width:150px;height:150px;animation:of-balance 1.6s ease-in-out infinite}
@keyframes of-balance{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(3deg)}}
.of-barre{margin-top:18px;width:100%;height:8px;border-radius:4px;background:#F0E2D6;overflow:hidden}
.of-barre span{display:block;height:100%;width:5%;border-radius:4px;background:#F3965C;transition:width .4s}
.of-code{margin:2px 0 0;font-size:40px;font-weight:900;letter-spacing:6px;text-align:center}
.of-message{margin-top:12px;background:#F6EBDD;border-radius:16px 16px 16px 4px;padding:12px 14px;font-size:13px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}
`

const ICONES = {
  micro: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="#521119" stroke-width="2.2"/><path d="M5.5 11 a6.5 6.5 0 0 0 13 0 M12 17.5 V21" fill="none" stroke="#521119" stroke-width="2.2" stroke-linecap="round"/></svg>',
  photo: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="#521119" stroke-width="2.2"/><circle cx="9" cy="10" r="2" fill="#521119"/><path d="M4 18 L10 13 L14 16 L17 13 L21 17" fill="none" stroke="#521119" stroke-width="2"/></svg>',
  sapin: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2 L18 11 H15 L20 18 H4 L9 11 H6 Z" fill="#3F6B4E"/><rect x="10.5" y="18" width="3" height="4" fill="#7A4A2A"/></svg>',
  mot: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20 L5 15 L15.5 4.5 a2.1 2.1 0 0 1 3 3 L8 18 Z" fill="none" stroke="#521119" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  lecture: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5 L19 12 L8 19 Z" fill="#F6EBDD"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="#F6EBDD"/><rect x="14" y="5" width="4" height="14" rx="1" fill="#F6EBDD"/></svg>',
  poubelle: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 7 H19 M9 7 V4.5 H15 V7 M7 7 L8 20 H16 L17 7" fill="none" stroke="#521119" stroke-width="2" stroke-linejoin="round"/></svg>',
  partager: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3 V15 M7 8 L12 3 L17 8 M5 13 V20 H19 V13" fill="none" stroke="#F6EBDD" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copier: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2" fill="none" stroke="#521119" stroke-width="2.2"/><path d="M5 16 V5 a1.5 1.5 0 0 1 1.5 -1.5 H15" fill="none" stroke="#521119" stroke-width="2.2" stroke-linecap="round"/></svg>',
  paquet: '<svg class="of-paquet" viewBox="0 0 120 120" aria-hidden="true"><rect x="22" y="52" width="76" height="56" fill="#3F6B4E"/><rect x="54" y="52" width="12" height="56" fill="#D9A441"/><rect x="16" y="38" width="88" height="18" rx="3" fill="#2B5240"/><rect x="54" y="38" width="12" height="18" fill="#D9A441"/><path d="M60 38 C44 14 26 24 38 34 C44 39 54 39 60 38 Z M60 38 C76 14 94 24 82 34 C76 39 66 39 60 38 Z" fill="#D9A441" stroke="#B8862E" stroke-width="2"/><ellipse cx="60" cy="37" rx="7" ry="6" fill="#F2C14E"/></svg>',
}

const echapper = (texte) => String(texte).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
const creer = (html) => {
  const boite = document.createElement('div')
  boite.innerHTML = html.trim()
  return boite.firstChild
}
const duree = (secondes) => `${Math.floor(secondes / 60)}:${String(Math.floor(secondes % 60)).padStart(2, '0')}`

let stylesPrets = false
const preparerStyles = () => {
  if (stylesPrets) return
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)
  stylesPrets = true
}

const formatVoix = () => {
  if (typeof MediaRecorder === 'undefined') return null
  const formats = [['audio/webm;codecs=opus', 'audio/webm'], ['audio/mp4', 'audio/mp4'], ['audio/ogg;codecs=opus', 'audio/ogg']]
  return formats.find(([f]) => MediaRecorder.isTypeSupported(f)) || null
}

const reduirePhoto = async (fichier) => {
  const image = await new Promise((resoudre, rejeter) => {
    const img = new Image()
    img.onload = () => resoudre(img)
    img.onerror = rejeter
    img.src = URL.createObjectURL(fichier)
  })
  const echelle = Math.min(1, COTE_PHOTO / Math.max(image.naturalWidth, image.naturalHeight))
  const toile = document.createElement('canvas')
  toile.width = Math.round(image.naturalWidth * echelle)
  toile.height = Math.round(image.naturalHeight * echelle)
  toile.getContext('2d').drawImage(image, 0, 0, toile.width, toile.height)
  URL.revokeObjectURL(image.src)
  const versBlob = (type, qualite) => new Promise((resoudre) => toile.toBlob(resoudre, type, qualite))
  let blob = await versBlob('image/webp', 0.8)
  if (!blob || blob.type !== 'image/webp') blob = await versBlob('image/jpeg', 0.82)
  return blob
}

const musique = (pause) => {
  const m = window.XMAR_MUSIQUE
  if (!m) return
  if (pause) m.pause()
  else if (!m.muted) m.play().catch(() => {})
}

export const ouvrirOffrir = () => {
  preparerStyles()
  const etat = {voix: null, voixUrl: null, photos: [], enregistrement: null, noel: false}
  let prenomMemorise = ''
  try { prenomMemorise = localStorage.getItem(CLE_PRENOM) || '' } catch (e) {}

  const voile = creer('<div class="of-voile"></div>')
  const feuille = creer('<div class="of-feuille" role="dialog"></div>')
  document.body.append(voile, feuille)

  const fermer = () => {
    arreterEnregistrement(true)
    if (etat.voixUrl) URL.revokeObjectURL(etat.voixUrl)
    etat.photos.forEach(liberer)
    voile.remove()
    feuille.remove()
    musique(false)
  }

  const liberer = (p) => {
    URL.revokeObjectURL(p.url)
    if (p.versions) Object.values(p.versions).forEach((v) => URL.revokeObjectURL(v.url))
  }

  const vignette = (p, i) => `<div class="of-photo"><div class="of-vignette ${p.etat}" style="background-image:url(${p.url})"><span>${p.etat === 'encours' ? t.offrirFigurineEnCours : p.etat === 'figurine' ? t.offrirFigurine : t.offrirPolaroid}</span><button type="button" data-retirer="${i}" aria-label="${t.retirer}">×</button></div>${p.versions ? `<div class="of-forme" role="group" aria-label="${t.offrirForme}"><button type="button" data-forme="figurine" data-photo="${i}" aria-pressed="${p.etat === 'figurine'}">${t.offrirFigurine}</button><button type="button" data-forme="polaroid" data-photo="${i}" aria-pressed="${p.etat === 'polaroid'}">${t.offrirFormePhoto}</button></div>` : ''}</div>`

  const entete = (titre) => `<div class="of-entete"><p>${titre}</p><button type="button" class="of-fermer" aria-label="${t.fermer}">×</button></div>`
  const brancherFermer = () => feuille.querySelector('.of-fermer').addEventListener('click', fermer)

  let lecteur = null
  let analyse = null

  const arreterEnregistrement = (annuler = false) => {
    const rec = etat.enregistrement
    if (!rec) return
    rec.annule = annuler
    if (rec.media.state !== 'inactive') rec.media.stop()
  }

  const dessinerComposer = (erreur = '') => {
    feuille.classList.remove('basse')
    const prenom = feuille.querySelector('[name=prenom]')?.value ?? prenomMemorise
    const texte = feuille.querySelector('[name=texte]')?.value ?? ''
    feuille.innerHTML = `${entete(t.offrirTitre)}
      <div class="of-corps">
        <label class="of-label">${t.offrirPrenom} <em>${t.offrirPrenomAide}</em>
          <input class="of-champ" name="prenom" type="text" maxlength="${PRENOM_MAX}" autocomplete="given-name" value="${echapper(prenom)}"></label>
        <p class="of-intro">${t.offrirIntro}</p>
        <div class="of-carte" data-zone="voix"></div>
        <div class="of-carte">
          <h3>${ICONES.photo}${t.offrirPhotos} <em>${t.offrirPhotosAide}</em></h3>
          <div class="of-photos">${etat.photos.map(vignette).join('')}
            ${etat.photos.length < PHOTOS_MAX ? `<button type="button" class="of-ajouter" data-action="photo"><b>+</b>${t.ajouter}</button>` : ''}</div>
          <p class="of-astuce">${t.offrirPhotosAstuce}</p>
          <input type="file" accept="image/*" capture="environment" data-source="camera" hidden>
          <input type="file" accept="image/*" data-source="galerie" hidden>
        </div>
        <div class="of-carte">
          <h3>${ICONES.mot}${t.offrirMot} <em>${t.offrirMotAide}</em></h3>
          <textarea class="of-champ" name="texte" maxlength="${TEXTE_MAX}" style="height:84px;resize:none" placeholder="${t.offrirMotExemple}">${echapper(texte)}</textarea>
          <p class="of-compteur"><span>${texte.length}</span> / ${TEXTE_MAX}</p>
        </div>
        ${avantNoel() ? `<div class="of-carte">
          <h3>${ICONES.sapin}${t.offrirQuand}</h3>
          <div class="of-quand"><button type="button" data-noel="non" class="${etat.noel ? '' : 'choisi'}">${t.offrirMaintenant}</button><button type="button" data-noel="oui" class="${etat.noel ? 'choisi' : ''}">${t.offrirLe25}</button></div>
          <p class="of-astuce">${t.offrirLe25Aide}</p>
        </div>` : ''}
        <p class="of-note">${t.offrirConfidentialite}</p>
      </div>
      <div class="of-pied">${erreur ? `<p class="of-erreur">${erreur}</p>` : ''}<button type="button" class="of-principal" data-action="emballer">${t.offrirEmballer}</button></div>`
    brancherFermer()
    dessinerVoix()

    const champTexte = feuille.querySelector('[name=texte]')
    champTexte.addEventListener('input', () => {
      feuille.querySelector('.of-compteur span').textContent = champTexte.value.length
      majBouton()
    })
    feuille.querySelector('[name=prenom]').addEventListener('input', majBouton)

    const entrees = feuille.querySelectorAll('input[type=file]')
    feuille.querySelector('[data-action=photo]')?.addEventListener('click', () => {
      prechargerDetourage()
      const choix = creer(`<div class="of-choix"><div>
        <button type="button" class="principal" data-source="camera">${t.offrirPrendrePhoto}</button>
        <button type="button" data-source="galerie">${t.offrirGalerie}</button>
        <button type="button" class="annuler">${t.annuler}</button></div></div>`)
      const fermerChoix = () => choix.remove()
      choix.addEventListener('click', (event) => {
        const source = event.target.closest('[data-source]')?.dataset.source
        if (event.target === choix || event.target.closest('.annuler')) return fermerChoix()
        if (!source) return
        fermerChoix()
        feuille.querySelector(`input[data-source=${source}]`).click()
      })
      document.body.appendChild(choix)
    })
    entrees.forEach((entree) => entree.addEventListener('change', async () => {
      const fichier = entree.files[0]
      if (!fichier) return
      let photo
      try {
        const blob = await reduirePhoto(fichier)
        photo = {blob, url: URL.createObjectURL(blob), etat: 'encours'}
        etat.photos.push(photo)
      } catch (e) {
        return dessinerComposer(t.offrirPhotoIllisible)
      }
      dessinerComposer()
      let decoupe = null
      try { decoupe = await detourer(photo.blob) } catch (e) {}
      if (!etat.photos.includes(photo)) return
      if (decoupe) {
        photo.versions = {
          polaroid: {blob: photo.blob, url: photo.url},
          figurine: {blob: decoupe, url: URL.createObjectURL(decoupe)},
        }
        photo.blob = decoupe
        photo.url = photo.versions.figurine.url
        photo.etat = 'figurine'
      } else {
        photo.etat = 'polaroid'
      }
      if (feuille.querySelector('[name=prenom]')) dessinerComposer()
    }))
    feuille.querySelectorAll('[data-retirer]').forEach((bouton) => bouton.addEventListener('click', () => {
      const [photo] = etat.photos.splice(Number(bouton.dataset.retirer), 1)
      liberer(photo)
      dessinerComposer()
    }))
    feuille.querySelectorAll('[data-forme]').forEach((bouton) => bouton.addEventListener('click', () => {
      const photo = etat.photos[Number(bouton.dataset.photo)]
      const forme = bouton.dataset.forme
      if (!photo?.versions || photo.etat === forme) return
      photo.etat = forme
      photo.blob = photo.versions[forme].blob
      photo.url = photo.versions[forme].url
      const bloc = bouton.closest('.of-photo')
      const apercu = bloc.querySelector('.of-vignette')
      apercu.className = `of-vignette ${forme}`
      apercu.style.backgroundImage = `url(${photo.url})`
      apercu.querySelector('span').textContent = forme === 'figurine' ? t.offrirFigurine : t.offrirPolaroid
      bloc.querySelectorAll('[data-forme]').forEach((b) => b.setAttribute('aria-pressed', String(b === bouton)))
    }))
    feuille.querySelector('[data-action=emballer]').addEventListener('click', emballer)
    feuille.querySelectorAll('[data-noel]').forEach((bouton) => bouton.addEventListener('click', () => {
      etat.noel = bouton.dataset.noel === 'oui'
      feuille.querySelectorAll('[data-noel]').forEach((b) => b.classList.toggle('choisi', b === bouton))
    }))
    majBouton()
  }

  const majBouton = () => {
    const bouton = feuille.querySelector('[data-action=emballer]')
    if (!bouton) return
    const prenom = feuille.querySelector('[name=prenom]').value.trim()
    const texte = feuille.querySelector('[name=texte]').value.trim()
    bouton.disabled = !prenom || !!etat.enregistrement || etat.photos.some((p) => p.etat === 'encours') || (!texte && !etat.voix && !etat.photos.length)
  }

  const dessinerVoix = () => {
    const zone = feuille.querySelector('[data-zone=voix]')
    if (!zone) return
    const titre = `<h3>${ICONES.micro}${t.offrirVoix} <em>${t.offrirVoixAide}</em></h3>`
    zone.classList.toggle('rec', !!etat.enregistrement)
    if (etat.enregistrement) {
      zone.innerHTML = `${titre}<div class="of-ligne"><button type="button" class="of-rond of-stop" aria-label="${t.arreter}"><span style="width:20px;height:20px;border-radius:4px;background:#fff;display:block"></span></button>
        <div class="of-onde">${'<span></span>'.repeat(20)}</div></div>
        <p class="of-etat"><span style="color:#B8232F">● ${t.offrirEnregistrement}</span><span class="of-temps">0:00 / ${duree(DUREE_MAX_VOIX)}</span></p>`
      zone.querySelector('.of-stop').addEventListener('click', () => arreterEnregistrement())
    } else if (etat.voix) {
      zone.innerHTML = `${titre}<div class="of-ligne"><button type="button" class="of-rond" data-action="ecouter" style="background:#521119" aria-label="${t.ecouter}">${ICONES.lecture}</button>
        <div class="of-onde">${'<span style="height:12px;background:#D9B8A8"></span>'.repeat(20)}</div>
        <span style="font-size:13px;font-weight:800">${duree(etat.voix.duree)}</span>
        <button type="button" class="of-rond" data-action="supprimer" style="background:#F6EBDD;width:40px;height:40px" aria-label="${t.supprimer}">${ICONES.poubelle}</button></div>`
      zone.querySelector('[data-action=ecouter]').addEventListener('click', () => {
        if (!lecteur) lecteur = new Audio(etat.voixUrl)
        const bouton = zone.querySelector('[data-action=ecouter]')
        if (lecteur.paused) {
          lecteur.play().catch(() => {})
          bouton.innerHTML = ICONES.pause
          lecteur.onended = () => { bouton.innerHTML = ICONES.lecture }
        } else {
          lecteur.pause()
          bouton.innerHTML = ICONES.lecture
        }
      })
      zone.querySelector('[data-action=supprimer]').addEventListener('click', () => {
        if (lecteur) lecteur.pause()
        lecteur = null
        URL.revokeObjectURL(etat.voixUrl)
        etat.voix = null
        etat.voixUrl = null
        dessinerVoix()
        majBouton()
      })
    } else {
      zone.innerHTML = `${titre}<button type="button" class="of-enregistrer"><i></i>${t.offrirEnregistrer}</button>`
      zone.querySelector('.of-enregistrer').addEventListener('click', demarrerEnregistrement)
    }
    majBouton()
  }

  const demarrerEnregistrement = async () => {
    const format = formatVoix()
    if (!format || !navigator.mediaDevices?.getUserMedia) return dessinerComposer(t.offrirMicroIndisponible)
    let flux
    try {
      flux = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}})
    } catch (e) {
      return dessinerComposer(t.offrirMicroRefuse)
    }
    musique(true)
    const morceaux = []
    const media = new MediaRecorder(flux, {mimeType: format[0], audioBitsPerSecond: 32000})
    const debut = performance.now()
    const rec = {media, flux, annule: false}
    etat.enregistrement = rec

    try {
      const contexte = new (window.AudioContext || window.webkitAudioContext)()
      const source = contexte.createMediaStreamSource(flux)
      const analyseur = contexte.createAnalyser()
      analyseur.fftSize = 64
      source.connect(analyseur)
      analyse = {contexte, analyseur, donnees: new Uint8Array(analyseur.frequencyBinCount)}
    } catch (e) {
      analyse = null
    }

    media.addEventListener('dataavailable', (event) => { if (event.data.size) morceaux.push(event.data) })
    media.addEventListener('stop', () => {
      flux.getTracks().forEach((piste) => piste.stop())
      if (analyse) analyse.contexte.close().catch(() => {})
      analyse = null
      etat.enregistrement = null
      musique(false)
      if (rec.annule) return
      const secondes = Math.min(DUREE_MAX_VOIX, (performance.now() - debut) / 1000)
      lecteur = null
      if (secondes >= 1 && morceaux.length) {
        etat.voix = {blob: new Blob(morceaux, {type: format[1]}), type: format[1], duree: secondes}
        etat.voixUrl = URL.createObjectURL(etat.voix.blob)
      }
      dessinerVoix()
    })
    media.start(250)
    dessinerVoix()

    const animer = () => {
      if (etat.enregistrement !== rec) return
      const secondes = (performance.now() - debut) / 1000
      const temps = feuille.querySelector('.of-temps')
      if (temps) temps.textContent = `${duree(secondes)} / ${duree(DUREE_MAX_VOIX)}`
      if (analyse) {
        analyse.analyseur.getByteFrequencyData(analyse.donnees)
        feuille.querySelectorAll('.of-onde span').forEach((barre, i) => {
          barre.style.height = `${6 + (analyse.donnees[(i + 2) % analyse.donnees.length] / 255) * 24}px`
        })
      }
      if (secondes >= DUREE_MAX_VOIX) arreterEnregistrement()
      else requestAnimationFrame(animer)
    }
    requestAnimationFrame(animer)
  }

  const dessinerEmballage = (progression) => {
    feuille.classList.remove('basse')
    feuille.innerHTML = `<div class="of-centre">${ICONES.paquet}
      <p style="margin:18px 0 0;font-size:21px;font-weight:900">${t.offrirEmballage}</p>
      <div class="of-barre"><span style="width:${Math.max(5, progression * 100)}%"></span></div>
      <p style="margin:14px 0 0;font-size:12px;color:#B26C4D">${t.offrirUnInstant}</p></div>`
  }

  const emballer = async () => {
    const prenom = feuille.querySelector('[name=prenom]').value.trim()
    const texte = feuille.querySelector('[name=texte]').value.trim()
    try { localStorage.setItem(CLE_PRENOM, prenom) } catch (e) {}
    prenomMemorise = prenom
    const texteGarde = texte
    dessinerEmballage(0.05)

    const fichiers = [etat.voix?.blob, ...etat.photos.map((p) => p.blob)].filter(Boolean)
    const echec = (message) => {
      dessinerComposer(message)
      const champ = feuille.querySelector('[name=texte]')
      champ.value = texteGarde
      feuille.querySelector('.of-compteur span').textContent = texteGarde.length
      majBouton()
    }

    const creation = await appeler('creer-cadeau', {
      expediteur: prenom,
      texte,
      voix: etat.voix ? etat.voix.type : null,
      photos: etat.photos.map((p) => p.blob.type),
      langue,
      noel: etat.noel && avantNoel(),
    }).catch(() => null)
    if (!creation || !creation.ok) {
      return echec(creation?.statut === 429 ? t.offrirTropDeCadeaux : t.offrirEchec)
    }

    const {id, code, jeton, envois} = creation.donnees
    try {
      for (let i = 0; i < envois.length; i++) {
        await envoyerFichier(envois[i].chemin, envois[i].jeton, fichiers[i])
        dessinerEmballage(0.1 + 0.8 * (i + 1) / envois.length)
      }
    } catch (e) {
      return echec(t.offrirEchec)
    }

    const confirmation = await appeler('confirmer-cadeau', {id, jeton}).catch(() => null)
    if (!confirmation || !confirmation.ok) return echec(t.offrirEchec)
    dessinerEmballage(1)
    const noel = etat.noel && avantNoel()
    setTimeout(() => dessinerPret(id, code, noel), 400)
  }

  const dessinerPret = (id, code, noel) => {
    const lien = `${window.location.origin}${window.location.pathname}?c=${id}`
    const codeLisible = `${code.slice(0, 3)} ${code.slice(3)}`
    const message = t.offrirMessage(lien, codeLisible, `${window.location.origin}${window.location.pathname}`, noel)
    feuille.classList.add('basse')
    feuille.innerHTML = `${entete(t.offrirPret)}
      <div class="of-corps">
        <p style="margin:4px 0 0;text-align:center;font-size:15px;line-height:1.45;color:#6A1E28">${t.offrirPretTexte}</p>
        <p style="margin:14px 0 0;text-align:center;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F">${t.offrirSonCode}</p>
        <p class="of-code">${codeLisible}</p>
        <div class="of-message">${echapper(message)}</div>
        <p class="of-note">${t.offrirNoterCode}</p>
      </div>
      <div class="of-pied">
        <button type="button" class="of-principal" data-action="partager">${ICONES.partager}${t.offrirEnvoyerMessage}</button>
        <button type="button" class="of-secondaire" data-action="copier">${ICONES.copier}${t.offrirCopier}</button>
      </div>`
    brancherFermer()
    const copier = async () => {
      try {
        await navigator.clipboard.writeText(message)
        feuille.querySelector('[data-action=copier]').lastChild.textContent = t.offrirCopie
      } catch (e) {}
    }
    feuille.querySelector('[data-action=copier]').addEventListener('click', copier)
    feuille.querySelector('[data-action=partager]').addEventListener('click', async () => {
      if (navigator.share) {
        try { await navigator.share({text: message}) } catch (e) {}
      } else {
        copier()
      }
    })
  }

  dessinerComposer()
}
