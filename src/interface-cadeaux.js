import {t} from './textes'

const STYLES = `
.ic-bulle{position:fixed;left:16px;right:84px;top:112px;z-index:16;background:rgba(246,235,221,.96);color:#521119;padding:12px 16px;border-radius:18px 18px 18px 4px;box-shadow:0 4px 14px rgba(0,0,0,.25);font-family:Nunito,system-ui,sans-serif;pointer-events:none}
.ic-bulle b{display:block;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F;text-transform:uppercase}
.ic-bulle p{margin:4px 0 0;font-size:15px;line-height:1.4;overflow-wrap:anywhere}
.ic-panneau{position:fixed;left:0;right:0;bottom:0;z-index:20;background:rgba(246,235,221,.97);border-radius:24px 24px 0 0;box-shadow:0 -6px 20px rgba(0,0,0,.2);padding:16px 18px 18px;color:#521119;font-family:Nunito,system-ui,sans-serif;transition:transform .4s cubic-bezier(.22,.8,.24,1)}
.ic-panneau.cache{transform:translateY(110%)}
.ic-haut{display:flex;justify-content:space-between;align-items:center;margin:-4px 0 10px}
.ic-haut p{margin:0;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F}
.ic-croix{width:40px;height:40px;margin:-6px -8px -6px 0;border:none;background:#EADBCB;border-radius:50%;font-size:20px;line-height:1;color:#521119}
.ic-voix{display:flex;align-items:center;gap:12px}
.ic-lire{flex:none;width:48px;height:48px;border-radius:50%;border:none;background:#521119;display:flex;align-items:center;justify-content:center;padding:0}
.ic-piste{flex:1;height:6px;border-radius:3px;background:#D9B8A8;overflow:hidden}
.ic-piste span{display:block;height:100%;width:0;background:#B8232F}
.ic-duree{font-size:14px;font-weight:800;min-width:34px;text-align:right}
.ic-bas{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}
.ic-bas span{font-size:13px;font-weight:700;color:#6A1E28}
.ic-telecharger{flex:none;min-height:40px;padding:0 16px;border-radius:999px;border:2px solid #521119;background:transparent;color:#521119;font-family:inherit;font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px}
.ic-telecharger:disabled{opacity:.4}
.ic-voile{position:fixed;inset:0;z-index:30;background:rgba(40,10,14,.55)}
.ic-dialogue{position:fixed;left:22px;right:22px;top:50%;transform:translateY(-50%);z-index:31;background:#FFFDF9;border-radius:22px;padding:22px 20px 18px;color:#521119;text-align:center;font-family:Nunito,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.ic-dialogue p.titre{margin:8px 0 0;font-size:20px;font-weight:900}
.ic-dialogue p.texte{margin:8px 0 0;font-size:15px;line-height:1.5;color:#6A1E28}
.ic-dialogue .oui{margin-top:16px;width:100%;min-height:52px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:16px;font-weight:900}
.ic-dialogue .fichier{margin-top:10px;width:100%;min-height:50px;border:2px solid #521119;border-radius:999px;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800}
.ic-dialogue .fichier.fait{border-color:#5DBB63;color:#2B5240}
.ic-choix{position:fixed;left:0;right:0;bottom:0;z-index:31;background:#FFFDF9;border-radius:24px 24px 0 0;padding:22px 20px 26px;color:#521119;font-family:Nunito,system-ui,sans-serif}
.ic-choix p.titre{margin:0;font-size:21px;font-weight:900}
.ic-choix p.texte{margin:6px 0 0;font-size:14px;line-height:1.45;color:#6A1E28}
.ic-option{margin-top:12px;width:100%;text-align:left;border:2px solid #E8D6C8;background:#fff;border-radius:18px;padding:14px 16px;font-family:inherit;color:#521119;display:flex;gap:12px;align-items:center}
.ic-option.conseil{border-color:#521119;background:#F6EBDD}
.ic-option b{display:block;font-size:16px;font-weight:900}
.ic-option small{display:block;margin-top:3px;font-size:13px;line-height:1.4;color:#6A1E28}
.ic-option em{font-style:normal;font-size:11px;font-weight:800;color:#F6EBDD;background:#B8232F;border-radius:999px;padding:2px 8px;margin-left:4px;vertical-align:2px}
.ic-choix .plus-tard{margin-top:8px;width:100%;min-height:46px;border:none;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800}
.ic-dialogue .non{margin-top:6px;width:100%;min-height:46px;border:none;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800}
.ic-compteur{position:fixed;left:16px;top:44px;z-index:14;min-height:44px;padding:0 16px 0 12px;border:none;border-radius:999px;background:rgba(82,17,25,.9);color:#F6EBDD;font-family:Nunito,system-ui,sans-serif;font-size:14px;font-weight:800;display:flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.ic-compteur em{font-style:normal;color:#F3965C}
.ic-feuille{position:fixed;left:0;right:0;top:84px;bottom:0;z-index:31;background:#FFFDF9;border-radius:24px 24px 0 0;color:#521119;font-family:Nunito,system-ui,sans-serif;display:flex;flex-direction:column}
.ic-feuille .entete{display:flex;justify-content:space-between;align-items:center;padding:18px 20px 4px}
.ic-feuille .entete p{margin:0;font-size:21px;font-weight:900}
.ic-feuille .entete span{display:block;margin-top:2px;font-size:14px;color:#6A1E28}
.ic-feuille .fermer{width:44px;height:44px;border:none;background:#F6EBDD;border-radius:50%;font-size:22px;color:#521119}
.ic-feuille .corps{flex:1;overflow-y:auto;padding:0 20px 24px}
.ic-feuille h2{margin:16px 0 0;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F}
.ic-ligne{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #F0E2D6}
.ic-ligne div{flex:1;min-width:0}
.ic-ligne b{display:block;font-size:15px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ic-ligne small{display:block;margin-top:2px;font-size:13px;color:#6A1E28}
.ic-ligne button{flex:none;min-height:36px;padding:0 14px;border:none;border-radius:999px;background:#F3965C;color:#521119;font-family:inherit;font-size:13px;font-weight:900}
.ic-ligne em{flex:none;font-style:normal;font-size:12px;font-weight:800;color:#B26C4D;text-align:right;max-width:120px}
.ic-fleche{position:fixed;z-index:14;width:34px;height:44px;margin:-44px 0 0 -17px;pointer-events:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.3))}
.ic-fleche svg{display:block;width:100%;height:100%;animation:ic-sauter 1.1s ease-in-out infinite}
@keyframes ic-sauter{0%,100%{transform:translateY(-4px)}50%{transform:translateY(-14px)}}
.ic-toast{position:fixed;left:50%;bottom:120px;z-index:40;transform:translateX(-50%);width:max-content;max-width:80%;background:rgba(82,17,25,.92);color:#F6EBDD;font-family:Nunito,system-ui,sans-serif;font-size:14px;font-weight:700;padding:10px 16px;border-radius:14px;text-align:center;transition:opacity .3s}
`

const ICONES = {
  lecture: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5 L19 12 L8 19 Z" fill="#F6EBDD"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="#F6EBDD"/><rect x="14" y="5" width="4" height="14" rx="1" fill="#F6EBDD"/></svg>',
  telecharger: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 4 V15 M7 10 L12 15 L17 10 M5 20 H19" fill="none" stroke="#521119" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  video: '<svg viewBox="0 0 24 24" width="30" height="30" style="flex:none" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="3" fill="none" stroke="#B8232F" stroke-width="2.2"/><path d="M17 10 L22 7 V17 L17 14 Z" fill="#B8232F"/></svg>',
  carte: '<svg viewBox="0 0 24 24" width="30" height="30" style="flex:none" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="#521119" stroke-width="2"/><rect x="7" y="6" width="10" height="8" fill="#F3965C"/><path d="M7 17 H17" stroke="#521119" stroke-width="2" stroke-linecap="round"/></svg>',
  grandTelecharger: '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M12 3 V15 M7 10 L12 15 L17 10 M5 20 H19" fill="none" stroke="#B8232F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cadeau: (c = '#F3965C') => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="10" width="18" height="11" rx="1.5" fill="none" stroke="${c}" stroke-width="2.2"/><rect x="2" y="7" width="20" height="4" rx="1" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M12 7 V21 M12 7 C9 2 5 4 7 6.5 M12 7 C15 2 19 4 17 6.5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  plein: (c) => `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="1.5" fill="${c}"/><rect x="3" y="7" width="18" height="4" rx="1" fill="${c}"/><rect x="11" y="7" width="2.5" height="14" fill="#F6EBDD"/><path d="M12 7 C9 2 5 4 7 6.5 M12 7 C15 2 19 4 17 6.5" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
}

const echapper = (texte) => String(texte ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
const creer = (html) => {
  const boite = document.createElement('div')
  boite.innerHTML = html.trim()
  return boite.firstChild
}
const duree = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '')
const dateCourte = (iso) => {
  try { return new Date(iso).toLocaleDateString(t.locale, {day: 'numeric', month: 'short'}) } catch (e) { return '' }
}

export const creerInterfaceCadeaux = () => {
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)

  const bulle = creer('<div class="ic-bulle" style="display:none"><b></b><p></p></div>')
  const panneau = creer(`<div class="ic-panneau cache">
    <div class="ic-haut"><p></p><button type="button" class="ic-croix" aria-label="${t.fermer}">×</button></div>
    <div class="ic-voix"><button type="button" class="ic-lire" aria-label="${t.ecouter}">${ICONES.lecture}</button><div class="ic-piste"><span></span></div><span class="ic-duree"></span></div>
    <div class="ic-bas"><span class="ic-lectures"></span><button type="button" class="ic-telecharger">${ICONES.telecharger}${t.telecharger}</button></div>
  </div>`)
  const compteur = creer('<button type="button" class="ic-compteur" style="display:none"></button>')
  const fleche = creer('<div class="ic-fleche" style="display:none"><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M12 2 H28 V26 H38 L20 48 L2 26 H12 Z" fill="#F3965C" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/></svg></div>')
  document.body.append(bulle, panneau, compteur, fleche)

  let rappels = {}
  let panneauVisible = false
  let feuilleOuverte = null

  panneau.querySelector('.ic-croix').addEventListener('click', () => rappels.fermer?.())
  panneau.querySelector('.ic-lire').addEventListener('click', () => rappels.lecture?.())
  panneau.querySelector('.ic-telecharger').addEventListener('click', () => {
    const voile = creer('<div class="ic-voile"></div>')
    const choix = creer(`<div class="ic-choix" role="dialog">
      <p class="titre">${t.garderTitre(echapper(rappels.expediteur))}</p><p class="texte">${t.garderTexte}</p>
      <button type="button" class="ic-option conseil" data-choix="video">${ICONES.video}<span><b>${t.videoSouvenir}<em>${t.conseille}</em></b><small>${t.videoDescription(duree(rappels.dureeVideo?.() || 15))}</small></span></button>
      <button type="button" class="ic-option" data-choix="fichiers">${ICONES.carte}<span><b>${t.carteEtVoix}</b><small>${t.carteEtVoixDescription}</small></span></button>
      <button type="button" class="plus-tard">${t.plusTard}</button></div>`)
    const fermer = () => { voile.remove(); choix.remove(); feuilleOuverte = null }
    voile.addEventListener('click', fermer)
    choix.querySelector('.plus-tard').addEventListener('click', fermer)
    choix.querySelectorAll('[data-choix]').forEach((bouton) => bouton.addEventListener('click', () => {
      fermer()
      if (bouton.dataset.choix === 'video') rappels.video?.()
      else rappels.telecharger?.()
    }))
    document.body.append(voile, choix)
    feuilleOuverte = fermer
  })

  const toast = (texte) => {
    const element = creer(`<div class="ic-toast">${echapper(texte)}</div>`)
    document.body.appendChild(element)
    setTimeout(() => { element.style.opacity = '0' }, 2800)
    setTimeout(() => element.remove(), 3200)
  }

  const ouvrirListe = (cadeaux, onVoir) => {
    const ligne = (c, action) => `<div class="ic-ligne">${ICONES.plein(c.couleur)}<div><b>${t.de(echapper(c.expediteur))}</b><small>${t.recuLe(dateCourte(c.recu_le))}</small></div>${action}</div>`
    const aOuvrir = cadeaux.filter((c) => c.aOuvrir)
    const le25 = cadeaux.filter((c) => !c.aOuvrir && c.enAttente)
    const ouverts = cadeaux.filter((c) => !c.aOuvrir && !c.enAttente)
    const etat = (c) => (c.lectures_restantes > 0 ? t.lecturesRestantes(c.lectures_restantes) : t.souvenirCourt)
    const voile = creer('<div class="ic-voile"></div>')
    const feuille = creer(`<div class="ic-feuille" role="dialog">
      <div class="entete"><div><p>${t.mesCadeaux}</p><span>${t.recusSousSapin(cadeaux.length)}</span></div><button type="button" class="fermer" aria-label="${t.fermer}">×</button></div>
      <div class="corps">
        ${aOuvrir.length ? `<h2>${t.aOuvrirTitre(aOuvrir.length)}</h2>${aOuvrir.map((c) => ligne(c, `<button type="button" data-voir="${c.id}">${t.voir}</button>`)).join('')}` : ''}
        ${le25.length ? `<h2>${t.le25Titre(le25.length)}</h2>${le25.map((c) => ligne(c, `<button type="button" data-voir="${c.id}">${t.etiquette25}</button>`)).join('')}` : ''}
        ${ouverts.length ? `<h2>${t.dejaOuvertsTitre(ouverts.length)}</h2>${ouverts.map((c) => ligne(c, `<em>${etat(c)}</em>`)).join('')}` : ''}
      </div></div>`)
    const fermer = () => { voile.remove(); feuille.remove(); feuilleOuverte = null }
    voile.addEventListener('click', fermer)
    feuille.querySelector('.fermer').addEventListener('click', fermer)
    feuille.querySelectorAll('[data-voir]').forEach((b) => b.addEventListener('click', () => { fermer(); onVoir(b.dataset.voir) }))
    document.body.append(voile, feuille)
    feuilleOuverte = fermer
  }

  return {
    montrer: (cadeau, contenu, nouveauxRappels) => {
      rappels = {...nouveauxRappels, expediteur: cadeau.expediteur}
      panneau.querySelector('.ic-haut p').textContent = t.cadeauDe(cadeau.expediteur)
      panneau.querySelector('.ic-voix').style.display = contenu.voix ? 'flex' : 'none'
      bulle.style.display = contenu.texte ? 'block' : 'none'
      bulle.querySelector('b').textContent = t.unCadeauDe(cadeau.expediteur)
      bulle.querySelector('p').textContent = contenu.texte || ''
      panneau.classList.remove('cache')
      panneauVisible = true
    },
    cacher: () => {
      panneau.classList.add('cache')
      bulle.style.display = 'none'
      panneauVisible = false
    },
    lecture: (enCours, avance, total) => {
      panneau.querySelector('.ic-lire').innerHTML = enCours ? ICONES.pause : ICONES.lecture
      panneau.querySelector('.ic-piste span').style.width = `${Math.min(100, avance / (total || 1) * 100)}%`
      panneau.querySelector('.ic-duree').textContent = duree(total)
    },
    lectures: (restantes, telecharge = false) => {
      panneau.querySelector('.ic-lectures').textContent = telecharge ? t.telechargeSouvenir : t.encoreOuvertures(restantes)
      panneau.querySelector('.ic-telecharger').disabled = telecharge
    },
    compteur: (aOuvrir, recus, onClic) => {
      compteur.style.display = recus ? 'flex' : 'none'
      compteur.innerHTML = `${ICONES.cadeau()}<span>${aOuvrir ? `<em>${t.nAOuvrir(aOuvrir)}</em> · ` : ''}${t.nRecus(recus)}</span>`
      compteur.onclick = onClic
    },
    liste: ouvrirListe,
    fleche: (visible, x = 0, y = 0) => {
      fleche.style.display = visible ? 'block' : 'none'
      if (visible) {
        fleche.style.left = `${x}px`
        fleche.style.top = `${y}px`
      }
    },
    toast,
    fichiersPrets: (fichiers, onTermine) => {
      const voile = creer('<div class="ic-voile"></div>')
      const dialogue = creer(`<div class="ic-dialogue" role="dialog">${ICONES.grandTelecharger}
        <p class="titre">${t.fichiersPrets}</p><p class="texte">${t.fichiersPretsTexte}</p>
        ${fichiers.map((f, i) => `<button type="button" class="fichier" data-i="${i}">${echapper(f.libelle)}</button>`).join('')}
        <button type="button" class="oui">${t.termine}</button></div>`)
      let enregistres = 0
      dialogue.querySelectorAll('.fichier').forEach((bouton) => bouton.addEventListener('click', async () => {
        const ok = await fichiers[Number(bouton.dataset.i)].enregistrer()
        if (ok) {
          enregistres++
          bouton.classList.add('fait')
          bouton.textContent = `✓ ${fichiers[Number(bouton.dataset.i)].libelle}`
        }
      }))
      dialogue.querySelector('.oui').addEventListener('click', () => {
        voile.remove()
        dialogue.remove()
        feuilleOuverte = null
        onTermine(enregistres)
      })
      document.body.append(voile, dialogue)
      feuilleOuverte = () => {}
    },
    occupe: () => panneauVisible || feuilleOuverte !== null,
  }
}
