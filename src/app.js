import {initScenePipelineModule} from './threejs-scene-init'
import {lancerAccueil} from './accueil'
import {accueillirCadeau} from './recevoir'
import {afficherOrdinateur, estOrdinateur} from './ordinateur'
import {surveillerChargement} from './garde-chargement'
import * as THREE from 'three'

window.THREE = THREE

const cadeauRecu = new URLSearchParams(window.location.search).get('c')

window.XMAR_ECHELLE = 'responsive'

const police = document.createElement('link')
police.rel = 'stylesheet'
police.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'
document.head.appendChild(police)

const musique = new Audio('./media/musique.mp3')
musique.loop = true
musique.volume = 0.25
window.XMAR_MUSIQUE = musique

let garde = null

const demarrerXR = () => {
  XR8.addCameraPipelineModules([
    garde.module(),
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
  const idValide = cadeauRecu && /^[0-9a-f-]{36}$/i.test(cadeauRecu)
  if (estOrdinateur()) return afficherOrdinateur(idValide ? cadeauRecu : null)
  if (idValide) await accueillirCadeau(cadeauRecu)
  await lancerAccueil({musique, sauterAccueil: false})
  garde = surveillerChargement()
  if (window.XR8) demarrerXR()
  else window.addEventListener('xrloaded', demarrerXR)
}

demarrer()
