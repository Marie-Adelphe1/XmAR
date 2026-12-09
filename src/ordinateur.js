import qrcode from 'qrcode-generator'
import {t} from './textes'

const ETOILE = 'M0 -10 l2.6 7.4 L10 0 l-7.4 2.6 L0 10 l-2.6 -7.4 L-10 0 l7.4 -2.6 Z'
const ETOILES = [[610, 120, 16, 0.8], [1150, 680, 20, 1.4], [700, 640, 14, 0.3], [1210, 140, 18, 2]]

const SAPIN = `<svg viewBox="0 0 220 260" aria-hidden="true">
<ellipse cx="110" cy="248" rx="86" ry="10" fill="#521119" opacity=".1"/>
<rect x="100" y="210" width="20" height="34" fill="#7A4A2A"/>
<path d="M110 92 L196 222 H24 Z" fill="#1E3D30"/><path d="M110 52 L176 158 H44 Z" fill="#2B5240"/><path d="M110 16 L156 96 H64 Z" fill="#3F6B4E"/>
<path d="M58 182 Q110 204 166 178" fill="none" stroke="#D9A441" stroke-width="3"/><path d="M74 128 Q110 144 150 124" fill="none" stroke="#D9A441" stroke-width="3"/>
<circle cx="86" cy="170" r="7" fill="#B8232F"/><circle cx="142" cy="196" r="8" fill="#B8232F"/><circle cx="128" cy="140" r="6" fill="#D9A441"/><circle cx="96" cy="112" r="5" fill="#B26C4D"/>
<path d="M110 2 l5 12 l13 2 l-10 9 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -9 l13 -2 Z" fill="#D9A441"/>
<g transform="translate(150 214)"><rect x="0" y="10" width="40" height="30" fill="#B8232F"/><rect x="17" y="10" width="6" height="30" fill="#D9A441"/><rect x="-3" y="3" width="46" height="9" rx="2" fill="#D7383F"/><path d="M20 3 C12 -9 2 -4 8 1 Z M20 3 C28 -9 38 -4 32 1 Z" fill="#D9A441"/></g>
<g transform="translate(32 220)"><rect x="0" y="6" width="32" height="24" fill="#3F6B4E"/><rect x="13" y="6" width="6" height="24" fill="#F6EBDD"/><rect x="-2" y="0" width="36" height="8" rx="2" fill="#2B5240"/></g>
</svg>`

const STYLES = `
.xo{position:fixed;inset:0;z-index:100;overflow:auto;font-family:Nunito,system-ui,sans-serif;color:#521119;background:radial-gradient(circle at 75% 40%,#F6EBDD 0,#FFFDF9 55%) #FFFDF9}
.xo-page{position:relative;max-width:1180px;min-height:100%;margin:0 auto;padding:120px 48px 90px;box-sizing:border-box;display:flex;align-items:center;gap:56px}
.xo-texte{flex:1 1 560px;max-width:560px}
.xo-texte .sur{margin:0;font-size:15px;font-weight:800;letter-spacing:1px;color:#B8232F}
.xo-texte h1{margin:12px 0 0;font-size:52px;font-weight:900;line-height:1.08}
.xo-texte .intro{margin:20px 0 0;font-size:19px;line-height:1.55;color:#6A1E28}
.xo-texte .note{margin:28px 0 0;font-size:14px;color:#6A1E28}
.xo-visuel{position:relative;flex:0 0 500px;height:470px}
.xo-sapin{position:absolute;left:0;top:30px;width:230px;height:290px}
.xo-sapin svg{width:100%;height:100%}
.xo-carte{position:absolute;right:0;top:120px;width:250px;background:#fff;border-radius:24px;padding:22px;box-sizing:border-box;box-shadow:0 18px 40px rgba(82,17,25,.18);text-align:center}
.xo-qr{display:inline-block;padding:10px;border:2px solid #F0E2D6;border-radius:14px}
.xo-qr svg{display:block;width:170px;height:170px}
.xo-carte .titre{margin:14px 0 0;font-size:16px;font-weight:900}
.xo-carte .aide{margin:6px 0 0;font-size:13px;color:#6A1E28}
.xo-pied{position:absolute;left:48px;bottom:40px;font-size:13px;color:#6A1E28}
.xo-pied a{color:inherit}
.xo-etoile{position:fixed;pointer-events:none}
.xo-etoile path{animation:xo-briller 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes xo-briller{0%,100%{opacity:.15;transform:scale(.5)}50%{opacity:1;transform:scale(1)}}
@media (max-width:980px){.xo-page{flex-direction:column;padding-top:60px}.xo-texte h1{font-size:40px}.xo-visuel{flex-basis:auto;width:500px;max-width:100%}}
`

export const estOrdinateur = () => {
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  const tactile = navigator.maxTouchPoints > 1 || window.matchMedia('(pointer: coarse)').matches
  return !mobile && !tactile
}

const codeQR = (adresse) => {
  const qr = qrcode(0, 'M')
  qr.addData(adresse)
  qr.make()
  const n = qr.getModuleCount()
  let chemin = ''
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) chemin += `M${x} ${y}h1v1h-1z`
    }
  }
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${t.ordiQRAlt}"><path d="${chemin}" fill="#521119"/></svg>`
}

export const afficherOrdinateur = (idCadeau) => {
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)

  const adresse = window.location.href
  const site = window.location.host
  const cadeau = Boolean(idCadeau)
  const page = document.createElement('div')
  page.className = 'xo'
  page.innerHTML = `
    ${ETOILES.concat(cadeau ? [[120, 90, 22, 0]] : []).map(([x, y, taille, delai]) => `<svg class="xo-etoile" style="left:${x}px;top:${y}px;width:${taille}px;height:${taille}px" viewBox="-10 -10 20 20" aria-hidden="true"><path style="animation-delay:${delai}s" d="${ETOILE}" fill="#D9A441"/></svg>`).join('')}
    <main class="xo-page">
      <div class="xo-texte">
        <p class="sur">${t.ordiSurTitre}</p>
        <h1>${cadeau ? t.ordiTitreCadeau : t.ordiTitre}</h1>
        <p class="intro">${cadeau ? t.ordiIntroCadeau : t.ordiIntro}</p>
        <p class="note">${t.ordiNote}</p>
      </div>
      <div class="xo-visuel">
        <div class="xo-sapin">${SAPIN}</div>
        <div class="xo-carte">
          <div class="xo-qr">${codeQR(adresse)}</div>
          <p class="titre">${cadeau ? t.ordiScannerCadeau : t.ordiScanner}</p>
          <p class="aide">${cadeau ? t.ordiAideCadeau : t.ordiAide(site)}</p>
        </div>
      </div>
      <p class="xo-pied">© ${t.noel2026} · <a href="https://www.linkedin.com/in/marie-adelphe-aguessy-a04689275/" target="_blank" rel="noopener">Marie-Adelphe A.</a> · @XmARbyAma</p>
    </main>`
  document.body.appendChild(page)
  document.title = cadeau ? t.ordiTitreCadeau.replace(/\.$/, '') + ' · XmAR' : 'XmAR · Christmas AR'
}
