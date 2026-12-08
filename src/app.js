import {initScenePipelineModule} from './threejs-scene-init'
import {lancerAccueil} from './accueil'
import {accueillirCadeau} from './recevoir'
import * as THREE from 'three'

window.THREE = THREE

const parametres = new URLSearchParams(window.location.search)
const modeSimple = parametres.get('mode') === 'simple'
const cadeauRecu = parametres.get('c')

window.XMAR_ECHELLE = modeSimple ? 'responsive' : 'absolute'

const police = document.createElement('link')
police.rel = 'stylesheet'
police.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'
document.head.appendChild(police)

const musique = new Audio('./media/musique.mp3')
musique.loop = true
musique.volume = 0.25
window.XMAR_MUSIQUE = musique

const demarrerXR = () => {
  XR8.addCameraPipelineModules([
    XR8.GlTextureRenderer.pipelineModule(),
    XR8.Threejs.pipelineModule(),
    XR8.XrController.pipelineModule(),
    LandingPage.pipelineModule(),
    XRExtras.FullWindowCanvas.pipelineModule(),
    XRExtras.Loading.pipelineModule(),
    XRExtras.RuntimeError.pipelineModule(),
    initScenePipelineModule(),
  ])

  const canvas = document.getElementById('camerafeed')
  XR8.XrController.configure({scale: window.XMAR_ECHELLE})
  XR8.run({canvas})
}

const demarrer = async () => {
  if (cadeauRecu && /^[0-9a-f-]{36}$/i.test(cadeauRecu)) await accueillirCadeau(cadeauRecu)
  await lancerAccueil({musique, sauterAccueil: modeSimple})
  if (window.XR8) demarrerXR()
  else window.addEventListener('xrloaded', demarrerXR)
}

demarrer()
