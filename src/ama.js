import {t, langue} from './textes'

const URL_AVIS = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/envoyer-avis`
const URL_LINKEDIN = 'https://www.linkedin.com/in/marie-adelphe-aguessy-a04689275/'

const STYLES = `
.am-bulle{position:fixed;left:16px;right:16px;top:112px;z-index:16;background:rgba(246,235,221,.96);color:#521119;padding:12px 16px;border-radius:18px 18px 18px 4px;box-shadow:0 4px 14px rgba(0,0,0,.25);font-family:Nunito,system-ui,sans-serif;pointer-events:none;transition:opacity .3s}
.am-bulle b{display:block;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F;text-transform:uppercase}
.am-bulle p{margin:4px 0 0;font-size:15px;line-height:1.4}
.am-barre{height:4px;border-radius:2px;background:#E8D6C8;margin-top:10px;overflow:hidden}
.am-barre span{display:block;height:100%;width:0;background:#B8232F}
.am-voix{position:fixed;z-index:15;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;border:3px solid #fff;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.3);background:#F6EBDD}
.am-voix.on{background:#F3965C}
.am-voix svg{width:30px;height:27px}
.am-voix .b{transform-box:fill-box;transform-origin:center}
.am-voix.on .b{animation:am-onde .7s ease-in-out infinite}
.am-voix .x{display:block}.am-voix.on .x{display:none}
@keyframes am-onde{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
.am-panneau{position:fixed;left:0;right:0;bottom:0;z-index:20;background:rgba(246,235,221,.97);border-radius:24px 24px 0 0;box-shadow:0 -6px 20px rgba(0,0,0,.2);padding:16px 20px 22px;color:#521119;font-family:Nunito,system-ui,sans-serif;transition:transform .4s cubic-bezier(.22,.8,.24,1)}
.am-panneau.cache{transform:translateY(110%)}
.am-haut{display:flex;justify-content:space-between;align-items:center}
.am-croix{width:40px;height:40px;margin:-8px -8px -8px 0;border:none;background:#EADBCB;border-radius:50%;font-size:20px;line-height:1;color:#521119}
.am-titre{margin:0;font-size:12px;font-weight:800;letter-spacing:.5px;color:#B8232F}
.am-principal,.am-secondaire{width:100%;border-radius:999px;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:10px;color:#521119}
.am-principal{margin-top:12px;min-height:54px;border:none;background:#F3965C;font-size:17px;font-weight:900}
.am-secondaire{margin-top:10px;min-height:50px;border:2px solid #521119;background:transparent;font-size:16px;font-weight:800}
.am-lien{margin:8px auto 0;min-height:44px;padding:0 10px;border:none;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800;display:flex;align-items:center;gap:8px;text-decoration:underline;text-underline-offset:3px}
.am-fleche{position:fixed;z-index:14;width:34px;height:44px;margin:-44px 0 0 -17px;pointer-events:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.3))}
.am-fleche svg{display:block;width:100%;height:100%;animation:am-sauter 1.1s ease-in-out infinite}
@keyframes am-sauter{0%,100%{transform:translateY(-4px)}50%{transform:translateY(-14px)}}
.am-voile{position:fixed;inset:0;z-index:30;background:rgba(40,10,14,.45)}
.am-feuille{position:fixed;left:0;right:0;bottom:0;z-index:31;background:#FFFDF9;border-radius:24px 24px 0 0;box-shadow:0 -6px 20px rgba(0,0,0,.25);color:#521119;font-family:Nunito,system-ui,sans-serif;display:flex;flex-direction:column;max-height:calc(100% - 84px)}
.am-entete{display:flex;justify-content:space-between;align-items:center;padding:18px 20px 10px}
.am-entete p{margin:0;font-size:20px;font-weight:900}
.am-fermer{flex:none;width:44px;height:44px;border:none;background:#F6EBDD;border-radius:50%;font-size:22px;color:#521119}
.am-corps{overflow-y:auto;padding:0 20px 24px}
.am-intro{margin:0;font-size:14px;line-height:1.45;color:#6A1E28}
.am-champ{display:block;margin-top:12px;font-size:13px;font-weight:800}
.am-champ em{font-style:normal;font-weight:700;color:#B26C4D}
.am-champ input,.am-champ textarea{display:block;width:100%;box-sizing:border-box;margin-top:5px;border:2px solid #E8D6C8;border-radius:14px;background:#fff;padding:11px 14px;font-family:inherit;font-size:16px;color:#521119}
.am-champ textarea{height:96px;resize:none}
.am-erreur{margin:10px 0 0;font-size:14px;font-weight:700;color:#B8232F}
.am-envoyer{margin-top:16px;width:100%;min-height:54px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:17px;font-weight:900}
.am-merci{text-align:center;padding:12px 8px 8px}
.am-merci p{margin:0;font-size:20px;font-weight:900}
.am-merci span{display:block;margin-top:6px;font-size:15px;line-height:1.45;color:#6A1E28}
.am-merci button{margin-top:18px;min-height:48px;padding:0 26px;border:2px solid #521119;border-radius:999px;background:transparent;color:#521119;font-family:inherit;font-size:16px;font-weight:800}
.am-corps h2{margin:22px 0 0;font-size:16px;font-weight:900;color:#B8232F}
.am-corps h2.petit{font-size:14px;color:#521119}
.am-corps .texte{margin:6px 0 0;font-size:15px;line-height:1.55}
.am-corps ul{margin:6px 0 0;padding-left:18px;font-size:15px;line-height:1.55}
.am-corps .credits{margin:6px 0 0;font-size:13px;line-height:1.55;color:#6A1E28}
.am-corps .copyright{margin:22px 0 0;padding-top:16px;border-top:1px solid #F0E2D6;text-align:center;font-size:14px;font-weight:800}
.am-corps .copyright a{color:#521119;text-underline-offset:3px}
.am-toast{position:fixed;left:50%;bottom:250px;z-index:40;transform:translateX(-50%);max-width:80%;background:rgba(82,17,25,.92);color:#F6EBDD;font-family:Nunito,system-ui,sans-serif;font-size:14px;font-weight:700;padding:10px 16px;border-radius:14px;text-align:center;transition:opacity .3s}
`

const ICONE_VOIX = `<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M6 3 H28 a4 4 0 0 1 4 4 V17 a4 4 0 0 1 -4 4 H14 L8 27 V21 H6 a4 4 0 0 1 -4 -4 V7 a4 4 0 0 1 4 -4 Z" fill="#FFFDF9" stroke="#521119" stroke-width="2" stroke-linejoin="round"/><rect class="b" x="10" y="8.5" width="3.4" height="7" rx="1.7" fill="#521119"/><rect class="b" style="animation-delay:.15s" x="15.3" y="6" width="3.4" height="12" rx="1.7" fill="#521119"/><rect class="b" style="animation-delay:.3s" x="20.6" y="8.5" width="3.4" height="7" rx="1.7" fill="#521119"/><path class="x" d="M5 4 L29 26" stroke="#B8232F" stroke-width="3" stroke-linecap="round"/></svg>`
const ICONE_CADEAU = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="10" width="18" height="11" rx="1.5" fill="none" stroke="#521119" stroke-width="2.2"/><rect x="2" y="7" width="20" height="4" rx="1" fill="none" stroke="#521119" stroke-width="2.2"/><path d="M12 7 V21 M12 7 C9 2 5 4 7 6.5 M12 7 C15 2 19 4 17 6.5" fill="none" stroke="#521119" stroke-width="2.2" stroke-linecap="round"/></svg>'
const ICONE_AVIS = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 5 H20 V16 H10 L5 20 V16 H4 Z" fill="none" stroke="#521119" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 9.5 H16 M8 12.5 H13" stroke="#521119" stroke-width="2" stroke-linecap="round"/></svg>'
const ICONE_INFO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="#521119" stroke-width="2"/><path d="M12 11 V17" stroke="#521119" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.4" fill="#521119"/></svg>'

const echapper = (texte) => texte.replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))

const creer = (html) => {
  const boite = document.createElement('div')
  boite.innerHTML = html.trim()
  return boite.firstChild
}

export const creerInterfaceAma = ({onBasculerVoix, onFermer}) => {
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)

  const bulle = creer(`<div class="am-bulle" style="display:none"><b>${t.ama}</b><p></p><div class="am-barre"><span></span></div></div>`)
  const boutonVoix = creer(`<button type="button" class="am-voix" style="display:none">${ICONE_VOIX}</button>`)
  const panneau = creer(`<div class="am-panneau cache">
    <div class="am-haut"><p class="am-titre">${t.cadeauAma}</p><button type="button" class="am-croix" aria-label="${t.fermer}">×</button></div>
    <button type="button" class="am-principal" data-action="offrir">${ICONE_CADEAU}${t.offrir}</button>
    <button type="button" class="am-secondaire" data-action="avis">${ICONE_AVIS}${t.avis}</button>
    <button type="button" class="am-lien" data-action="infos">${ICONE_INFO}${t.infos}</button>
  </div>`)
  const fleche = creer('<div class="am-fleche" style="display:none"><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M12 2 H28 V26 H38 L20 48 L2 26 H12 Z" fill="#F3965C" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/></svg></div>')
  document.body.append(bulle, boutonVoix, panneau, fleche)

  const texteBulle = bulle.querySelector('p')
  const barre = bulle.querySelector('.am-barre span')
  let panneauVisible = false
  let feuilleOuverte = null

  const toast = (texte) => {
    const element = creer(`<div class="am-toast">${echapper(texte)}</div>`)
    document.body.appendChild(element)
    setTimeout(() => { element.style.opacity = '0' }, 2200)
    setTimeout(() => element.remove(), 2600)
  }

  const ouvrirFeuille = (titre, contenu) => {
    const voile = creer('<div class="am-voile"></div>')
    const feuille = creer(`<div class="am-feuille" role="dialog" aria-label="${echapper(titre)}">
      <div class="am-entete"><p>${echapper(titre)}</p><button type="button" class="am-fermer" aria-label="${t.fermer}">×</button></div>
      <div class="am-corps"></div></div>`)
    feuille.querySelector('.am-corps').appendChild(contenu)
    const fermer = () => {
      voile.remove()
      feuille.remove()
      feuilleOuverte = null
    }
    voile.addEventListener('click', fermer)
    feuille.querySelector('.am-fermer').addEventListener('click', fermer)
    document.body.append(voile, feuille)
    feuilleOuverte = fermer
    return fermer
  }

  const ouvrirAvis = () => {
    const formulaire = creer(`<form novalidate>
      <p class="am-intro">${t.avisIntro}</p>
      <label class="am-champ">${t.nom} <em>${t.obligatoire}</em><input name="name" type="text" maxlength="80" autocomplete="name" placeholder="${t.nomExemple}"></label>
      <label class="am-champ">${t.email} <em>${t.obligatoire}</em><input name="email" type="email" maxlength="160" autocomplete="email" placeholder="${t.emailExemple}"></label>
      <label class="am-champ">${t.message} <em>${t.obligatoire}</em><textarea name="message" maxlength="2000" placeholder="${t.messageExemple}"></textarea></label>
      <input name="website" type="text" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <p class="am-erreur" hidden></p>
      <button type="submit" class="am-envoyer">${t.envoyer}</button>
    </form>`)
    const ouvertA = Date.now()
    const fermer = ouvrirFeuille(t.avisTitre, formulaire)
    const erreur = formulaire.querySelector('.am-erreur')
    const bouton = formulaire.querySelector('.am-envoyer')

    formulaire.addEventListener('submit', async (event) => {
      event.preventDefault()
      const donnees = new FormData(formulaire)
      const nom = String(donnees.get('name')).trim()
      const email = String(donnees.get('email')).trim()
      const message = String(donnees.get('message')).trim()
      const montrer = (texte) => {
        erreur.textContent = texte
        erreur.hidden = false
      }
      if (!nom || !email || !message) return montrer(t.champsManquants)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return montrer(t.emailInvalide)

      erreur.hidden = true
      bouton.disabled = true
      bouton.textContent = t.envoi
      donnees.set('t', String(ouvertA))
      donnees.set('lang', langue)
      try {
        const reponse = await fetch(URL_AVIS, {method: 'POST', body: donnees})
        if (!reponse.ok) throw new Error(String(reponse.status))
        const merci = creer(`<div class="am-merci"><p>${t.merci}</p><span>${t.merciTexte}</span><button type="button">${t.retour}</button></div>`)
        merci.querySelector('button').addEventListener('click', fermer)
        formulaire.replaceWith(merci)
      } catch (e) {
        montrer(t.envoiImpossible)
        bouton.disabled = false
        bouton.textContent = t.envoyer
      }
    })
  }

  const ouvrirInfos = () => {
    const corps = document.createElement('div')
    corps.innerHTML = t.infosSections.map(([titre, texte]) => `<h2>${titre}</h2>${
      Array.isArray(texte) ? `<ul>${texte.map((ligne) => `<li>${ligne}</li>`).join('')}</ul>` : `<p class="texte">${texte}</p>`
    }`).join('') + `<h2 class="petit">${t.credits}</h2><p class="credits">${t.creditsTexte}</p>
      <p class="copyright"><a href="${URL_LINKEDIN}" target="_blank" rel="noopener">${t.copyright}</a></p>`
    ouvrirFeuille(t.infos, corps)
  }

  panneau.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action
    if (action === 'offrir') toast(t.offrirBientot)
    if (action === 'avis') ouvrirAvis()
    if (action === 'infos') ouvrirInfos()
  })
  panneau.querySelector('.am-croix').addEventListener('click', onFermer)
  boutonVoix.addEventListener('click', onBasculerVoix)

  return {
    sousTitres: (visible, texte = '', progression = 0) => {
      bulle.style.display = visible ? 'block' : 'none'
      if (!visible) return
      if (texteBulle.textContent !== texte) texteBulle.textContent = texte
      barre.style.width = `${Math.round(progression * 1000) / 10}%`
    },
    boutonVoix: (visible, x = 0, y = 0, active = false) => {
      boutonVoix.style.display = visible ? 'flex' : 'none'
      if (!visible) return
      boutonVoix.style.left = `${x}px`
      boutonVoix.style.top = `${y}px`
      boutonVoix.classList.toggle('on', active)
      boutonVoix.setAttribute('aria-label', active ? t.couperAma : t.ecouterAma)
    },
    panneau: (visible) => {
      if (panneauVisible === visible) return
      panneauVisible = visible
      panneau.classList.toggle('cache', !visible)
    },
    fleche: (visible, x = 0, y = 0) => {
      fleche.style.display = visible ? 'block' : 'none'
      if (!visible) return
      fleche.style.left = `${x}px`
      fleche.style.top = `${y}px`
    },
    occupe: () => panneauVisible || bulle.style.display === 'block' || feuilleOuverte !== null,
  }
}