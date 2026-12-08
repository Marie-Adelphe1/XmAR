
const PAGES = [
  {
    numero: '',
    titre: '<br>Salut,<br>un cadeau vous attend peut-être sous un sapin, ce Noël',
    texte: '',
    illustration: 'cadeau',
  },
  {
    numero: '01',
    titre: 'Installez votre sapin',
    texte: "Suivez les indications pour poser le sapin chez vous, puis découvrez si quelqu'un lui a confié un cadeau pour vous.",
    illustration: 'sapin',
  },
  {
    numero: '02',
    titre: 'Partagez le sourire',
    texte: "Un message vocal, une photo, quelques mots : déposez un cadeau sous le sapin d'une personne qui vous est chère, ce Noël.",
    illustration: 'offrir',
  },
]

const DUREE_LOGO = 3300   

// ===== Styles et animations =====
const STYLES = `
.xa-logo{position:fixed;inset:0;z-index:40;background:#FFFDF9;display:flex;align-items:center;justify-content:center;transition:opacity .5s ease,transform .5s ease}
.xa-logo.xa-sortie{opacity:0;transform:scale(1.04)}
.xa-logo img,.xa-logo .xa-logo-texte{width:62vw;max-width:260px;animation:xa-apparaitre 1.1s cubic-bezier(.2,1.4,.4,1) both}
.xa-logo-texte{font-family:Nunito,sans-serif;font-weight:900;font-size:64px;color:#521119;text-align:center}
.xa-etoile{position:absolute;width:18px;height:18px;opacity:0;animation:xa-scintiller 1.4s ease-in-out .6s infinite}
@keyframes xa-apparaitre{0%{opacity:0;transform:scale(.55) rotate(-6deg)}100%{opacity:1;transform:none}}
@keyframes xa-scintiller{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}

.xa-ecran{position:fixed;inset:0;z-index:30;background:#FFFDF9;color:#521119;font-family:Nunito,system-ui,sans-serif;overflow:hidden;transition:opacity .5s ease}
.xa-ecran.xa-sortie{opacity:0}
.xa-piste{display:flex;width:300%;height:100%;transition:transform .55s cubic-bezier(.22,.8,.24,1)}
.xa-page{width:33.3334%;height:100%;box-sizing:border-box;padding:64px 24px 190px;display:flex;flex-direction:column;align-items:center;text-align:center}
.xa-illu{width:100%;display:flex;justify-content:center}
.xa-illu svg{width:100%;max-width:360px;max-height:38vh;height:auto}
.xa-textes{opacity:0;transform:translateY(16px);transition:opacity .45s ease .25s,transform .45s ease .25s}
.xa-page.xa-active .xa-textes{opacity:1;transform:none}
.xa-numero{margin:10px 0 0;font-size:27px;font-weight:900;letter-spacing:2px;color:#B8232F}
.xa-titre{margin:4px 0 0;font-size:27px;font-weight:800;line-height:1.25}
.xa-texte{margin:12px auto 0;max-width:310px;font-size:16px;line-height:1.5;color:#6A1E28}
.xa-passer{position:absolute;top:16px;right:16px;min-height:48px;padding:0 6px;background:none;border:none;font-family:inherit;font-size:15px;font-weight:700;color:#521119;transition:opacity .3s}
.xa-bas{position:absolute;left:24px;right:24px;bottom:32px}
.xa-bouton{width:100%;min-height:56px;border:none;border-radius:999px;background:#521119;color:#F6EBDD;font-family:inherit;font-size:17px;font-weight:800;white-space:nowrap}
.xa-points{display:flex;justify-content:center;gap:6px;margin-top:18px}
.xa-point{width:7px;height:7px;border-radius:999px;background:#D9B8A8;transition:width .35s ease,background .35s ease}
.xa-point.xa-actif{width:22px;background:#521119}

.xa-son{position:fixed;top:16px;left:16px;z-index:45;width:48px;height:48px;border-radius:50%;border:none;padding:0;background:#F6EBDD;display:flex;align-items:center;justify-content:center;transition:all .4s ease}
.xa-son.xa-experience{left:auto;right:14px;top:44px;width:56px;height:56px;background:rgba(246,235,221,.95);box-shadow:0 4px 14px rgba(0,0,0,.25)}
.xa-son svg{width:34px;height:34px}

.a-cadeau{animation:xa-flotter 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-couvercle{animation:xa-couvercle 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.a-ombre{animation:xa-ombre 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-d1{animation:xa-deriver 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-d2{animation:xa-deriver 4.6s ease-in-out .8s infinite;transform-box:fill-box;transform-origin:center}
.a-boule{animation:xa-balancer 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
.a-b{animation:xa-briller 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-sapin{animation:xa-sapin 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.a-l{animation:xa-clignoter 1.6s ease-in-out infinite}
.a-anneau{animation:xa-anneau 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-voyage{animation:xa-voyage 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-onde{animation:xa-onde 1.4s ease-in-out infinite}
.a-chemin{animation:xa-chemin 1.6s linear infinite}
.a-photo{animation:xa-photo 4.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.a-hp{animation:xa-battre 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes xa-flotter{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes xa-couvercle{0%,68%,100%{transform:translateY(0) rotate(0)}76%{transform:translateY(-14px) rotate(-4deg)}84%{transform:translateY(-4px) rotate(3deg)}}
@keyframes xa-ombre{0%,100%{transform:scale(1);opacity:.14}50%{transform:scale(.9);opacity:.08}}
@keyframes xa-deriver{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-12px) rotate(7deg)}}
@keyframes xa-balancer{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes xa-briller{0%,100%{opacity:.15;transform:scale(.5)}50%{opacity:1;transform:scale(1)}}
@keyframes xa-sapin{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
@keyframes xa-clignoter{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes xa-anneau{0%,100%{transform:scale(.92);opacity:.6}50%{transform:scale(1.06);opacity:1}}
@keyframes xa-voyage{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(18px,-14px) rotate(6deg)}}
@keyframes xa-onde{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes xa-chemin{to{stroke-dashoffset:-40}}
@keyframes xa-photo{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-10px) rotate(4deg)}}
@keyframes xa-battre{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
`

// ===== Icônes du haut-parleur =====
const HP_ACTIF = `<svg viewBox="0 0 48 48" aria-hidden="true">
<g class="a-hp"><path d="M7 19 H15 L26 10 V38 L15 29 H7 Z" fill="#D9A441" stroke="#521119" stroke-width="2" stroke-linejoin="round"/><path d="M10 22 V26" stroke="#F2C14E" stroke-width="2" stroke-linecap="round"/></g>
<ellipse cx="21" cy="8" rx="5" ry="2.4" fill="#3F6B4E" stroke="#521119" stroke-width="1.2" transform="rotate(-25 21 8)"/><circle cx="26" cy="9" r="2.6" fill="#B8232F" stroke="#521119" stroke-width="1.2"/>
<path class="a-onde" d="M31 19 a7 7 0 0 1 0 10" fill="none" stroke="#521119" stroke-width="2.6" stroke-linecap="round"/>
<path class="a-onde" style="animation-delay:.3s" d="M35 14 a13 13 0 0 1 0 20" fill="none" stroke="#B8232F" stroke-width="2.6" stroke-linecap="round"/>
<path class="a-onde" style="animation-delay:.6s" d="M39 9 a19 19 0 0 1 0 30" fill="none" stroke="#521119" stroke-width="2.6" stroke-linecap="round"/></svg>`

const HP_COUPE = `<svg viewBox="0 0 48 48" aria-hidden="true">
<path d="M7 19 H15 L26 10 V38 L15 29 H7 Z" fill="#D9B8A8" stroke="#521119" stroke-width="2" stroke-linejoin="round"/><ellipse cx="21" cy="8" rx="5" ry="2.4" fill="#D9B8A8" stroke="#521119" stroke-width="1.2" transform="rotate(-25 21 8)"/>
<path d="M32 19 L42 29 M42 19 L32 29" stroke="#521119" stroke-width="3" stroke-linecap="round"/></svg>`

// ===== Illustrations animées =====
const ETOILE = (x, y, taille, delai) =>
  `<path class="a-b" style="animation-delay:${delai}s" transform="translate(${x} ${y}) scale(${taille})" d="M0 -10 l2.6 7.4 L10 0 l-7.4 2.6 L0 10 l-2.6 -7.4 L-10 0 l7.4 -2.6 Z" fill="#D9A441"/>`

const ILLUSTRATIONS = {
  cadeau: `<svg viewBox="0 0 320 300" aria-hidden="true">
<circle cx="160" cy="160" r="130" fill="#F6EBDD"/>
<ellipse class="a-ombre" cx="166" cy="276" rx="92" ry="12" fill="#521119"/>
<g class="a-d1"><path d="M48 214 V146 a20 20 0 0 1 40 0" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/><path d="M48 214 V146 a20 20 0 0 1 40 0" fill="none" stroke="#B8232F" stroke-width="12" stroke-linecap="round" stroke-dasharray="9 9"/></g>
<g class="a-boule"><path d="M262 14 V58" stroke="#B26C4D" stroke-width="2"/><rect x="255" y="56" width="14" height="10" rx="2" fill="#D9A441"/><circle cx="262" cy="84" r="20" fill="#B8232F"/><circle cx="255" cy="77" r="6" fill="#FFFFFF" opacity=".45"/><path d="M243 88 Q262 96 281 88" fill="none" stroke="#D9A441" stroke-width="3"/></g>
<g class="a-cadeau">
<polygon points="196,156 236,134 236,240 196,262" fill="#7E1720"/>
<rect x="92" y="156" width="104" height="106" fill="#B8232F"/>
<rect x="92" y="156" width="104" height="8" fill="#000000" opacity=".12"/>
<rect x="136" y="156" width="16" height="106" fill="#D9A441"/>
<polygon points="212,147.2 220,142.8 220,248.8 212,253.2" fill="#B8862E"/>
<path d="M100 176 L100 248" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".25"/>
<g class="a-couvercle">
<polygon points="84,126 124,104 244,104 204,126" fill="#D7383F"/>
<polygon points="204,126 244,104 244,134 204,156" fill="#8E1A24"/>
<rect x="84" y="126" width="120" height="30" rx="3" fill="#B8232F"/>
<polygon points="136,126 152,126 192,104 176,104" fill="#F2C14E"/>
<polygon points="100,117.2 108,112.8 228,112.8 220,117.2" fill="#F2C14E"/>
<rect x="136" y="126" width="16" height="30" fill="#D9A441"/>
<polygon points="220,117.2 228,112.8 228,142.8 220,147.2" fill="#B8862E"/>
<path d="M162 116 C140 84 112 96 126 112 C134 120 150 118 162 116 Z" fill="#D9A441" stroke="#B8862E" stroke-width="2"/>
<path d="M166 116 C188 84 216 96 202 112 C194 120 178 118 166 116 Z" fill="#D9A441" stroke="#B8862E" stroke-width="2"/>
<path d="M158 120 L146 142 L154 140 L156 148 Z" fill="#D9A441"/><path d="M170 120 L184 140 L176 139 L174 147 Z" fill="#D9A441"/>
<ellipse cx="164" cy="116" rx="10" ry="8" fill="#F2C14E" stroke="#B8862E" stroke-width="2"/>
</g></g>
<g class="a-d2"><path d="M246 236 C262 214 290 216 296 230 C282 230 268 236 258 250 Z" fill="#1E3D30"/><path d="M240 252 C238 228 256 214 270 220 C262 230 256 242 254 258 Z" fill="#3F6B4E"/><circle cx="252" cy="250" r="7" fill="#B8232F"/><circle cx="262" cy="244" r="6" fill="#B8232F"/></g>
${ETOILE(58, 74, 1, 0)}${ETOILE(196, 40, .7, .8)}${ETOILE(30, 262, .7, 1.6)}
</svg>`,

  sapin: `<svg viewBox="0 0 320 300" aria-hidden="true">
<circle cx="160" cy="150" r="130" fill="#EEF3EC"/>
<ellipse class="a-anneau" cx="160" cy="268" rx="78" ry="18" fill="none" stroke="#5DBB63" stroke-width="7"/>
<g class="a-sapin">
<rect x="150" y="236" width="20" height="30" rx="3" fill="#7A4A2A"/>
<path d="M160 150 L232 244 H88 Z" fill="#1E3D30"/><path d="M160 104 L216 188 H104 Z" fill="#2B5240"/><path d="M160 60 L200 132 H120 Z" fill="#3F6B4E"/>
<path d="M116 168 Q160 186 206 166" fill="none" stroke="#D9A441" stroke-width="3"/><path d="M100 220 Q160 238 222 216" fill="none" stroke="#D9A441" stroke-width="3"/>
<circle cx="138" cy="150" r="7" fill="#B8232F"/><circle cx="186" cy="196" r="8" fill="#B8232F"/><circle cx="124" cy="206" r="7" fill="#D9A441"/><circle cx="176" cy="118" r="6" fill="#D9A441"/><circle cx="200" cy="232" r="7" fill="#B26C4D"/>
<circle class="a-l" cx="132" cy="176" r="3.5" fill="#F2C14E"/><circle class="a-l" style="animation-delay:.4s" cx="160" cy="180" r="3.5" fill="#F2C14E"/><circle class="a-l" style="animation-delay:.8s" cx="190" cy="174" r="3.5" fill="#F2C14E"/>
<circle class="a-l" style="animation-delay:.2s" cx="118" cy="226" r="3.5" fill="#F2C14E"/><circle class="a-l" style="animation-delay:.6s" cx="160" cy="232" r="3.5" fill="#F2C14E"/><circle class="a-l" style="animation-delay:1s" cx="204" cy="224" r="3.5" fill="#F2C14E"/>
<path d="M160 36 l6 14 l15 2 l-11 10 l3 15 l-13 -8 l-13 8 l3 -15 l-11 -10 l15 -2 Z" fill="#D9A441"/>
</g>
${ETOILE(64, 102, 1, 0)}${ETOILE(258, 80, .7, 1.1)}${ETOILE(266, 210, .7, .5)}
</svg>`,

  offrir: `<svg viewBox="0 0 320 300" aria-hidden="true">
<circle cx="160" cy="160" r="130" fill="#FBEDEC"/>
<path class="a-chemin" d="M96 196 Q160 92 232 176" fill="none" stroke="#B26C4D" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 16"/>
<g transform="translate(206 120)"><rect x="24" y="96" width="14" height="22" rx="2" fill="#7A4A2A"/><path d="M31 30 L72 100 H-10 Z" fill="#1E3D30"/><path d="M31 4 L60 58 H2 Z" fill="#3F6B4E"/><path d="M31 -12 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 Z" fill="#D9A441"/><circle cx="20" cy="74" r="5" fill="#B8232F"/><circle cx="46" cy="84" r="5" fill="#D9A441"/></g>
<g class="a-voyage">
<polygon points="134,196 156,184 156,248 134,260" fill="#7E1720"/><rect x="56" y="196" width="78" height="64" fill="#B8232F"/><rect x="88" y="196" width="12" height="64" fill="#D9A441"/>
<polygon points="51,180 73,168 161,168 139,180" fill="#D7383F"/><rect x="51" y="180" width="88" height="20" rx="2" fill="#B8232F"/><polygon points="139,180 161,168 161,186 139,198" fill="#8E1A24"/>
<polygon points="88,180 100,180 122,168 110,168" fill="#F2C14E"/><rect x="88" y="180" width="12" height="20" fill="#D9A441"/>
<path d="M104 172 C90 152 72 160 82 170 C88 176 98 174 104 172 Z" fill="#D9A441" stroke="#B8862E" stroke-width="1.6"/><path d="M108 172 C122 152 140 160 130 170 C124 176 114 174 108 172 Z" fill="#D9A441" stroke="#B8862E" stroke-width="1.6"/>
<ellipse cx="106" cy="172" rx="6" ry="5" fill="#F2C14E" stroke="#B8862E" stroke-width="1.6"/>
</g>
<g transform="translate(18 108)"><path class="a-onde" d="M10 18 a14 14 0 0 1 0 28" fill="none" stroke="#521119" stroke-width="4" stroke-linecap="round"/><path class="a-onde" style="animation-delay:.25s" d="M20 8 a26 26 0 0 1 0 48" fill="none" stroke="#521119" stroke-width="4" stroke-linecap="round"/><path class="a-onde" style="animation-delay:.5s" d="M30 -2 a38 38 0 0 1 0 68" fill="none" stroke="#521119" stroke-width="4" stroke-linecap="round"/></g>
<g class="a-photo"><rect x="124" y="40" width="62" height="72" rx="3" fill="#FFFFFF" stroke="#E8D6C8" stroke-width="1.5"/><rect x="130" y="46" width="50" height="46" fill="#F3965C"/><circle cx="146" cy="62" r="7" fill="#F6EBDD"/><path d="M130 92 L150 72 L164 84 L172 78 L180 86 V92 Z" fill="#B26C4D"/></g>
${ETOILE(268, 50, 1, 0)}${ETOILE(40, 78, .7, .9)}
</svg>`,
}


const injecterStyles = () => {
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)
}

const attendre = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms))


const creerBoutonSon = (musique) => {
  const bouton = document.createElement('button')
  bouton.className = 'xa-son'
  const mettreAJour = () => {
    bouton.innerHTML = musique.muted ? HP_COUPE : HP_ACTIF
    bouton.setAttribute('aria-label', musique.muted ? 'Remettre le son' : 'Couper le son')
  }
  bouton.addEventListener('click', (event) => {
    event.stopPropagation()
    musique.muted = !musique.muted
    if (!musique.muted) musique.play().catch(() => {})
    mettreAJour()
  })
  mettreAJour()
  return bouton
}


const afficherLogo = async () => {
  const ecran = document.createElement('div')
  ecran.className = 'xa-logo'
  ecran.innerHTML = `
    <img src="./media/logo.png" alt="XmAR">
    <svg class="xa-etoile" style="top:34%;left:22%" viewBox="-10 -10 20 20"><path d="M0 -10 l2.6 7.4 L10 0 l-7.4 2.6 L0 10 l-2.6 -7.4 L-10 0 l7.4 -2.6 Z" fill="#D9A441"/></svg>
    <svg class="xa-etoile" style="top:58%;right:20%;animation-delay:.9s" viewBox="-10 -10 20 20"><path d="M0 -10 l2.6 7.4 L10 0 l-7.4 2.6 L0 10 l-2.6 -7.4 L-10 0 l7.4 -2.6 Z" fill="#D9A441"/></svg>
    <svg class="xa-etoile" style="top:40%;right:26%;animation-delay:1.3s;width:12px;height:12px" viewBox="-10 -10 20 20"><path d="M0 -10 l2.6 7.4 L10 0 l-7.4 2.6 L0 10 l-2.6 -7.4 L-10 0 l7.4 -2.6 Z" fill="#B8232F"/></svg>`
  // Si le fichier du logo manque, on affiche un logo texte
  ecran.querySelector('img').addEventListener('error', (event) => {
    const texte = document.createElement('div')
    texte.className = 'xa-logo-texte'
    texte.innerHTML = 'Xm<span style="color:#B8232F">AR</span>'
    event.target.replaceWith(texte)
  })
  document.body.appendChild(ecran)
  await attendre(DUREE_LOGO)
  ecran.classList.add('xa-sortie')
  await attendre(500)
  ecran.remove()
}


const afficherPages = () => new Promise((quandCommencer) => {
  const ecran = document.createElement('div')
  ecran.className = 'xa-ecran'
  ecran.innerHTML = `
    <div class="xa-piste">
      ${PAGES.map((page) => `
        <section class="xa-page">
          <div class="xa-illu">${ILLUSTRATIONS[page.illustration]}</div>
          <div class="xa-textes">
            ${page.numero ? `<p class="xa-numero">${page.numero}</p>` : ''}
            <h1 class="xa-titre">${page.titre}</h1>
            ${page.texte ? `<p class="xa-texte">${page.texte}</p>` : ''}
          </div>
        </section>`).join('')}
    </div>
    <button class="xa-passer" type="button">Passer</button>
    <div class="xa-bas">
      <button class="xa-bouton" type="button">Suivant</button>
      <div class="xa-points">${PAGES.map(() => '<span class="xa-point"></span>').join('')}</div>
    </div>`
  document.body.appendChild(ecran)

  const piste = ecran.querySelector('.xa-piste')
  const pages = ecran.querySelectorAll('.xa-page')
  const points = ecran.querySelectorAll('.xa-point')
  const bouton = ecran.querySelector('.xa-bouton')
  const passer = ecran.querySelector('.xa-passer')
  let index = 0

  const montrer = (nouvelIndex) => {
    index = Math.max(0, Math.min(PAGES.length - 1, nouvelIndex))
    piste.style.transform = `translateX(-${index * 100 / PAGES.length}%)`
    pages.forEach((page, i) => page.classList.toggle('xa-active', i === index))
    points.forEach((point, i) => point.classList.toggle('xa-actif', i === index))
    const derniere = index === PAGES.length - 1
    bouton.textContent = derniere ? 'Commencer' : 'Suivant'
    passer.style.opacity = derniere ? '0' : '1'
    passer.style.pointerEvents = derniere ? 'none' : 'auto'
  }

  const terminer = async () => {
    ecran.classList.add('xa-sortie')
    await attendre(500)
    ecran.remove()
    quandCommencer()
  }

  bouton.addEventListener('click', () => {
    if (index === PAGES.length - 1) terminer()
    else montrer(index + 1)
  })
  passer.addEventListener('click', () => montrer(PAGES.length - 1))


  let departX = null
  ecran.addEventListener('touchstart', (event) => { departX = event.touches[0].clientX }, {passive: true})
  ecran.addEventListener('touchend', (event) => {
    if (departX === null) return
    const ecart = event.changedTouches[0].clientX - departX
    if (Math.abs(ecart) > 50) montrer(index + (ecart < 0 ? 1 : -1))
    departX = null
  })

  
  requestAnimationFrame(() => requestAnimationFrame(() => montrer(0)))
})


export const lancerAccueil = async ({musique, sauterAccueil}) => {
  injecterStyles()

  
  const demarrerMusique = () => {
    if (!musique.muted) musique.play().catch(() => {})
  }
  document.addEventListener('pointerdown', demarrerMusique, {once: true})

  const boutonSon = creerBoutonSon(musique)

  if (!sauterAccueil) {
    await afficherLogo()
    document.body.appendChild(boutonSon)
    await afficherPages()
  } else {
    document.body.appendChild(boutonSon)
  }

  
  boutonSon.classList.add('xa-experience')
}
