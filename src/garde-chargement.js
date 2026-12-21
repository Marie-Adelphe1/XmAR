import {t} from './textes'

const DELAI = 20000

const STYLES = `
.gc-voile{position:fixed;inset:0;z-index:2147483000;background:rgba(43,10,15,.35);display:flex;align-items:flex-end;font-family:Nunito,system-ui,sans-serif;opacity:0;transition:opacity .3s ease}
.gc-voile.visible{opacity:1}
.gc-feuille{width:100%;box-sizing:border-box;background:#FFFDF9;color:#521119;border-radius:28px 28px 0 0;padding:26px 24px calc(30px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.25);transform:translateY(30px);transition:transform .35s ease}
.gc-voile.visible .gc-feuille{transform:none}
.gc-poignee{width:44px;height:5px;border-radius:3px;background:#E8D6C8;margin:-12px auto 16px}
.gc-feuille h2{margin:0;font-size:22px;font-weight:900;line-height:1.25}
.gc-feuille p{margin:8px 0 0;font-size:15px;line-height:1.5;color:#6A1E28}
.gc-feuille ul{margin:14px 0 0;padding:12px 14px 12px 32px;background:#F6EBDD;border-radius:16px;font-size:15px;line-height:1.6}
.gc-relancer{margin-top:18px;width:100%;min-height:56px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:17px;font-weight:900;cursor:pointer}
.gc-patienter{margin-top:8px;width:100%;min-height:48px;border:none;background:transparent;color:#521119;font-family:inherit;font-size:15px;font-weight:800;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
`

export const surveillerChargement = () => {
  let minuteur = null
  let voile = null
  let termine = false

  const fermer = () => {
    if (!voile) return
    const element = voile
    voile = null
    element.classList.remove('visible')
    setTimeout(() => element.remove(), 300)
  }

  const afficher = () => {
    if (termine || voile) return
    if (!document.getElementById('gc-styles')) {
      const style = document.createElement('style')
      style.id = 'gc-styles'
      style.textContent = STYLES
      document.head.appendChild(style)
    }
    voile = document.createElement('div')
    voile.className = 'gc-voile'
    voile.innerHTML = `<div class="gc-feuille" role="dialog" aria-modal="true" aria-labelledby="gc-titre">
      <div class="gc-poignee"></div>
      <h2 id="gc-titre">${t.chargementTitre}</h2>
      <p>${t.chargementTexte}</p>
      <ul><li>${t.chargementConseil1}</li><li>${t.chargementConseil2}</li></ul>
      <button type="button" class="gc-relancer">${t.chargementRelancer}</button>
      <button type="button" class="gc-patienter">${t.chargementPatienter}</button>
    </div>`
    document.body.appendChild(voile)
    requestAnimationFrame(() => voile && voile.classList.add('visible'))
    voile.querySelector('.gc-relancer').addEventListener('click', () => window.location.reload())
    voile.querySelector('.gc-patienter').addEventListener('click', () => {
      fermer()
      armer()
    })
  }

  const armer = () => {
    clearTimeout(minuteur)
    minuteur = setTimeout(afficher, DELAI)
  }

  const arreter = () => {
    if (termine) return
    termine = true
    clearTimeout(minuteur)
    fermer()
  }

  armer()

  return {
    arreter,
    module: () => ({
      name: 'garde-chargement',
      onCameraStatusChange: ({status}) => {
        if (status === 'hasVideo' || status === 'failed') arreter()
      },
      onUpdate: () => arreter(),
    }),
  }
}
