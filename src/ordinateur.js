import qrcode from 'qrcode-generator'
import {t} from './textes'

const STYLES = `
.xo{position:fixed;inset:0;z-index:100;overflow:auto;background:#FFFFFF;color:#521119;font-family:Nunito,system-ui,sans-serif}
.xo-logo{position:absolute;left:48px;top:32px;height:80px;width:auto}
.xo-centre{min-height:100%;box-sizing:border-box;padding:120px 24px 60px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.xo-qr{padding:16px;border:2px solid #F0E2D6;border-radius:20px;line-height:0}
.xo-qr svg{width:240px;height:240px}
.xo-titre{margin:28px 0 0;font-size:26px;font-weight:900}
.xo-texte{margin:8px 0 0;font-size:16px;color:#6A1E28}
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

  const cadeau = Boolean(idCadeau)
  const page = document.createElement('div')
  page.className = 'xo'
  page.innerHTML = `
    <img class="xo-logo" src="./media/logo.png" alt="XmAR">
    <main class="xo-centre">
      <div class="xo-qr">${codeQR(window.location.href)}</div>
      <p class="xo-titre">${cadeau ? t.ordiTitreCadeau : t.ordiTitre}</p>
      <p class="xo-texte">${cadeau ? t.ordiTexteCadeau : t.ordiTexte}</p>
    </main>`
  document.body.appendChild(page)
  document.title = cadeau ? `${t.ordiTitreCadeau} · XmAR` : 'XmAR · Christmas AR'
}
