// app.js : point d'entrée de XmAR (accueil, puis 8th Wall + Three.js)
import {initScenePipelineModule} from './threejs-scene-init'
import {lancerAccueil} from './accueil'
import * as THREE from 'three'

window.THREE = THREE

const parametres = new URLSearchParams(window.location.search)
const modeSimple = parametres.get('mode') === 'simple'

// Échelle : 'absolute' (taille réelle) ou 'responsive' (mode simple de secours)
window.XMAR_ECHELLE = modeSimple ? 'responsive' : 'absolute'

// ===== Police Nunito =====
const police = document.createElement('link')
police.rel = 'stylesheet'
police.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800;900&display=swap'
document.head.appendChild(police)

// ===== Musique de fond =====
const musique = new Audio('./media/musique.mp3')
musique.loop = true
musique.volume = 0.25
window.XMAR_MUSIQUE = musique   

// ===== Démarrage de la réalité augmentée =====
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


lancerAccueil({musique, sauterAccueil: modeSimple}).then(() => {
  window.XR8 ? demarrerXR() : window.addEventListener('xrloaded', demarrerXR)
})