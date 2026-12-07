// app.js : point d'entrée de XmAR (8th Wall + Three.js)
import {initScenePipelineModule} from './threejs-scene-init'
import * as THREE from 'three'

window.THREE = THREE

// Échelle : 'absolute' (taille réelle, demande un calibrage) ou 'responsive' (mode simple de secours)
// On passe en mode simple si l'adresse contient ?mode=simple
const modeSimple = new URLSearchParams(window.location.search).get('mode') === 'simple'
window.XMAR_ECHELLE = modeSimple ? 'responsive' : 'absolute'

const onxrloaded = () => {
  XR8.addCameraPipelineModules([
    XR8.GlTextureRenderer.pipelineModule(),      // Affiche l'image de la caméra
    XR8.Threejs.pipelineModule(),                // Crée la scène Three.js
    XR8.XrController.pipelineModule(),           // Suivi de l'espace (SLAM)
    LandingPage.pipelineModule(),                // Navigateurs non compatibles
    XRExtras.FullWindowCanvas.pipelineModule(),  // Plein écran
    XRExtras.Loading.pipelineModule(),           // Écran de chargement
    XRExtras.RuntimeError.pipelineModule(),      // Écran d'erreur
    initScenePipelineModule(),                   // Le sapin XmAR
  ])

  const canvas = document.getElementById('camerafeed')
  XR8.XrController.configure({scale: window.XMAR_ECHELLE})
  XR8.run({canvas})
}

window.XR8 ? onxrloaded() : window.addEventListener('xrloaded', onxrloaded)