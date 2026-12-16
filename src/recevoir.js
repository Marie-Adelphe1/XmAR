import {t} from './textes'
import {appeler, cleAppareil} from './serveur'
import {choisirCouleur, enregistrer, nouveau, rubanPour, synchroniser, enAttente} from './mes-cadeaux'

const STYLES = `
.rc-ecran{position:fixed;inset:0;z-index:50;background:#FFFDF9;color:#521119;font-family:Nunito,system-ui,sans-serif;display:flex;flex-direction:column}
.rc-haut{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 26px 10px;text-align:center;overflow-y:auto}
.rc-haut h1{margin:14px 0 0;font-size:26px;font-weight:900;line-height:1.22}
.rc-haut .sur{margin:14px 0 0;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F}
.rc-haut .texte{margin:10px 0 0;font-size:16px;line-height:1.5;color:#6A1E28}
.rc-cases{position:relative;display:flex;justify-content:center;gap:6px;margin-top:20px}
.rc-cases span{width:44px;height:56px;border-radius:12px;border:2px solid #E8D6C8;background:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900}
.rc-cases span.actif{border-color:#521119}
.rc-cases.faux span{border-color:#B8232F}
.rc-cases i{width:6px}
.rc-cases input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:none}
.rc-erreur{margin:12px 0 0;min-height:20px;font-size:14px;font-weight:800;color:#B8232F}
.rc-bas{padding:12px 24px 30px}
.rc-principal{width:100%;min-height:56px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:17px;font-weight:900}
.rc-principal:disabled{background:#D9B8A8}
.rc-lien{margin-top:10px;width:100%;min-height:48px;border:none;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800;text-decoration:underline;text-underline-offset:3px}
.rc-etapes{margin:16px 0 0;padding:14px 16px 14px 34px;text-align:left;background:#F6EBDD;border-radius:16px;font-size:15px;line-height:1.6}
.rc-paquet{width:170px;height:160px}
.rc-paquet g{animation:rc-balance 2.2s ease-in-out infinite;transform-origin:80px 130px}
@keyframes rc-balance{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(3deg)}}
`

const paquet = (couleur = '#B8232F', ruban = '#D9A441', eteint = false) => `<svg class="rc-paquet" viewBox="0 0 160 150" aria-hidden="true">
<ellipse cx="80" cy="140" rx="54" ry="7" fill="#521119" opacity=".12"/>
<g${eteint ? ' style="animation:none;opacity:.45"' : ''}><rect x="34" y="66" width="92" height="68" fill="${couleur}"/><rect x="73" y="66" width="14" height="68" fill="${ruban}"/>
<rect x="27" y="48" width="106" height="22" rx="3" fill="${couleur}"/><rect x="27" y="48" width="106" height="22" rx="3" fill="#fff" opacity=".12"/><rect x="73" y="48" width="14" height="22" fill="${ruban}"/>
<path d="M80 48 C60 18 36 30 52 42 C60 48 72 48 80 48 Z M80 48 C100 18 124 30 108 42 C100 48 88 48 80 48 Z" fill="${ruban}"/>
<ellipse cx="80" cy="47" rx="9" ry="7" fill="${ruban}"/></g></svg>`

const echapper = (texte) => String(texte).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
const navigateurIntegre = () => /FBAN|FBAV|FB_IAB|Instagram|LinkedInApp|Snapchat|TikTok|musical_ly|Line\//i.test(navigator.userAgent)

export const accueillirCadeau = (id) => new Promise((terminer) => {
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)
  const ecran = document.createElement('div')
  ecran.className = 'rc-ecran'
  document.body.appendChild(ecran)

  const finir = () => {
    ecran.remove()
    const url = new URL(window.location.href)
    url.searchParams.delete('c')
    window.history.replaceState(null, '', url.pathname + url.search)
    terminer()
  }

  const dessiner = (haut, bas) => {
    ecran.innerHTML = `<div class="rc-haut">${haut}</div><div class="rc-bas">${bas}</div>`
  }

  const message = (titre, texte, bouton) => {
    dessiner(`${paquet('#D9B8A8', '#E8D6C8', true)}<h1>${titre}</h1><p class="texte">${texte}</p>`,
      `<button type="button" class="rc-principal">${bouton}</button>`)
    ecran.querySelector('.rc-principal').addEventListener('click', finir)
  }

  const trouve = (cadeau) => {
    dessiner(`${paquet(cadeau.couleur, rubanPour(cadeau.couleur))}<p class="sur">${t.recBonCode}</p>
      <h1>${t.recTrouve(echapper(cadeau.expediteur))}</h1><p class="texte">${enAttente(cadeau) ? t.recTrouveTexteNoel : t.recTrouveTexte}</p>`,
      `<button type="button" class="rc-principal">${t.recVoirSapin}</button>`)
    ecran.querySelector('.rc-principal').addEventListener('click', finir)
  }

  const saisie = () => {
    dessiner(`${paquet()}<h1>${t.recAttend}</h1><p class="texte">${t.recCodeTexte}</p>
      <div class="rc-cases">${[0, 1, 2].map(() => '<span></span>').join('')}<i></i>${[3, 4, 5].map(() => '<span></span>').join('')}
        <input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="${t.recCodeLabel}"></div>
      <p class="rc-erreur" role="alert"></p>`,
      `<button type="button" class="rc-principal" disabled>${t.recOuvrir}</button>
       <button type="button" class="rc-lien">${t.recSansCode}</button>`)

    const champ = ecran.querySelector('.rc-cases input')
    const cases = [...ecran.querySelectorAll('.rc-cases span')]
    const bouton = ecran.querySelector('.rc-principal')
    const erreur = ecran.querySelector('.rc-erreur')
    const zone = ecran.querySelector('.rc-cases')

    const maj = () => {
      champ.value = champ.value.replace(/\D/g, '').slice(0, 6)
      cases.forEach((c, i) => {
        c.textContent = champ.value[i] || ''
        c.classList.toggle('actif', i === champ.value.length)
      })
      bouton.disabled = champ.value.length !== 6
    }
    champ.addEventListener('input', () => {
      zone.classList.remove('faux')
      erreur.textContent = ''
      maj()
    })
    champ.addEventListener('focus', maj)
    setTimeout(() => champ.focus(), 300)
    maj()

    ecran.querySelector('.rc-lien').addEventListener('click', finir)
    bouton.addEventListener('click', async () => {
      bouton.disabled = true
      bouton.textContent = t.recVerification
      await synchroniser().catch(() => {})
      const couleur = choisirCouleur()
      const reponse = await appeler('ouvrir-cadeau', {id, code: champ.value, appareil: cleAppareil(), couleur}).catch(() => null)
      bouton.textContent = t.recOuvrir
      if (!reponse) {
        erreur.textContent = t.recConnexion
        return maj()
      }
      const {statut, donnees} = reponse
      if (reponse.ok) {
        const cadeau = {...donnees, couleur: donnees.couleur || couleur}
        enregistrer(cadeau)
        nouveau.ecrire(cadeau.id)
        return trouve(cadeau)
      }
      if (statut === 401 && donnees.erreur === 'code') {
        zone.classList.add('faux')
        erreur.textContent = t.recMauvaisCode(donnees.essais_restants)
        champ.value = ''
        maj()
        return champ.focus()
      }
      if (statut === 401 || statut === 429) {
        erreur.textContent = t.recBloque
        champ.value = ''
        return maj()
      }
      if (statut === 409) return message(t.recDejaTitre, t.recDejaTexte, t.recDecouvrir)
      if (statut === 404) return message(t.recIntrouvableTitre, t.recIntrouvableTexte, t.recDecouvrir)
      erreur.textContent = t.recConnexion
      maj()
    })
  }

  if (navigateurIntegre()) {
    dessiner(`${paquet()}<h1>${t.recNavTitre}</h1><p class="texte">${t.recNavTexte}</p>
      <ol class="rc-etapes"><li>${t.recNavEtape1}</li><li>${t.recNavEtape2}</li></ol>`,
      `<button type="button" class="rc-principal">${t.recCopierLien}</button>
       <button type="button" class="rc-lien">${t.recContinuer}</button>`)
    const copier = ecran.querySelector('.rc-principal')
    copier.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href)
        copier.textContent = t.recLienCopie
      } catch (e) {}
    })
    ecran.querySelector('.rc-lien').addEventListener('click', saisie)
  } else {
    saisie()
  }
})
