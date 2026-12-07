// XmAR : sapin de Noël en réalité augmentée (8th Wall + Three.js)
import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

// ===== Réglages =====
const HAUTEUR_MODELE = 3.332   // hauteur du fichier sapin.glb
const TAILLE_DEPART = 1.6      // taille du sapin à la pose, en mètres
const TAILLE_MIN = 0.5
const TAILLE_MAX = 2.4
const HAUTEUR_TELEPHONE = 1.5  // hauteur supposée du téléphone (mode simple)
const DISTANCE_MAX = 4         // on ne pose pas le sapin à plus de 4 m
const DUREE_CONSEILS = 6       // secondes d'affichage des conseils au démarrage (mode simple)
const DELAI_SECOURS = 6        // secondes de mesure avant de passer tout seul en mode simple
const DEBUG = true             // infos de test en haut de l'écran (à mettre à false avant le lancement)

// Lissage des tremblements
const LISSAGE = 0.3            // plus c'est petit, plus on lisse (entre 0 et 1)
const SEUIL_DEPLACEMENT = 0.03 // au-delà de 3 cm par image, c'est un vrai mouvement
const SEUIL_ROTATION = 0.03    // au-delà de ce petit angle, c'est une vraie rotation

const COULEUR_ATTENTE = 0xD9A441  // or : on ne vise pas encore le sol
const COULEUR_OK = 0x5DBB63       // vert : on peut poser le sapin

// Les 4 états de l'expérience
const MODE_POSE = 'pose'              // première pose du sapin
const MODE_POSE_FAITE = 'posé'        // sapin fixé, anneau caché
const MODE_QUESTION = 'question'      // « Voulez-vous déplacer le sapin ? »
const MODE_DEPLACEMENT = 'déplacement'

export const initScenePipelineModule = () => {
  let ensemble = null          // le sapin + ses étincelles
  let modeleSapin = null       // le sapin seul (pour détecter un toucher dessus)
  let etincelles = null
  let materiauLumieres = null
  let repere = null
  let ombre = null
  let soleil = null
  let consigne = null
  let bulleChoix = null
  let panneauTaille = null
  let zoneDebug = null
  let mode = MODE_POSE
  let viseeValide = false
  let suiviOk = true
  let etatSuivi = ''
  let raisonSuivi = ''
  let debut = null
  let debutCalibrage = null
  let bascule = false
  const echelleReelle = window.XMAR_ECHELLE === 'absolute'
  const raycaster = new THREE.Raycaster()
  const solVirtuel = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const pointVise = new THREE.Vector3()
  const direction = new THREE.Vector3()
  const pointTouche = new THREE.Vector2()
  const projete = new THREE.Vector3()
  const cameraLissee = {position: new THREE.Vector3(), rotation: new THREE.Quaternion(), prete: false}

  // ===== Interface =====
  const styleBulle = {
    position: 'fixed', left: '16px', bottom: '16%', maxWidth: '78%',
    background: 'rgba(246, 235, 221, 0.95)', color: '#521119',
    padding: '12px 16px', borderRadius: '18px 18px 18px 4px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
    fontFamily: 'Nunito, system-ui, sans-serif', fontSize: '15px', lineHeight: '1.4',
  }
  // Boutons : texte toujours sur une seule ligne
  const styleBoutonPrincipal = 'font-family:inherit;font-size:15px;font-weight:800;white-space:nowrap;' +
    'background:#F3965C;color:#521119;border:none;border-radius:999px;padding:8px 22px;'
  const styleBoutonSecondaire = 'font-family:inherit;font-size:15px;font-weight:800;white-space:nowrap;' +
    'background:transparent;color:#521119;border:2px solid #521119;border-radius:999px;padding:6px 20px;'

  const creerInterface = () => {
    // Bulle de consigne : elle informe, on ne la touche pas
    consigne = document.createElement('div')
    Object.assign(consigne.style, styleBulle, {zIndex: 10, pointerEvents: 'none'})
    document.body.appendChild(consigne)

    // Bulle de choix : une question et deux boutons
    bulleChoix = document.createElement('div')
    bulleChoix.innerHTML = `
      <p style="margin:0 0 10px;">Voulez-vous déplacer le sapin ?</p>
      <div style="display:flex;gap:10px;">
        <button data-choix="oui" style="${styleBoutonPrincipal}">Oui</button>
        <button data-choix="non" style="${styleBoutonSecondaire}">Non</button>
      </div>`
    Object.assign(bulleChoix.style, styleBulle, {zIndex: 13, display: 'none'})
    document.body.appendChild(bulleChoix)
    bulleChoix.querySelector('[data-choix="oui"]').addEventListener('click', () => {
      bulleChoix.style.display = 'none'
      mode = MODE_DEPLACEMENT
    })
    bulleChoix.querySelector('[data-choix="non"]').addEventListener('click', () => {
      bulleChoix.style.display = 'none'
      mode = MODE_POSE_FAITE
    })

    // Curseur de taille : il se touche, donc il a la forme d'une pilule
    panneauTaille = document.createElement('div')
    panneauTaille.innerHTML = `
      <label style="display:flex;align-items:center;gap:12px;white-space:nowrap;">
        Taille
        <input type="range" min="${TAILLE_MIN}" max="${TAILLE_MAX}" step="0.05"
               value="${TAILLE_DEPART}" style="width:160px;accent-color:#F3965C;">
      </label>`
    Object.assign(panneauTaille.style, {
      position: 'fixed', left: '50%', bottom: '5%', transform: 'translateX(-50%)',
      background: 'rgba(82, 17, 25, 0.88)', color: '#F6EBDD',
      padding: '10px 18px', borderRadius: '999px',
      fontFamily: 'Nunito, system-ui, sans-serif', fontSize: '15px',
      zIndex: 11, display: 'none',
    })
    document.body.appendChild(panneauTaille)
    const curseur = panneauTaille.querySelector('input')
    curseur.addEventListener('input', () => changerTaille(parseFloat(curseur.value)))

    if (DEBUG) {
      zoneDebug = document.createElement('div')
      Object.assign(zoneDebug.style, {
        position: 'fixed', top: '8px', left: '8px', right: '8px', zIndex: 12,
        background: 'rgba(0, 0, 0, 0.6)', color: '#fff', fontSize: '11px',
        fontFamily: 'monospace', padding: '4px 8px', borderRadius: '6px', pointerEvents: 'none',
      })
      document.body.appendChild(zoneDebug)
    }
  }

  const ecrireConsigne = (texte) => {
    consigne.style.display = texte ? 'block' : 'none'
    if (consigne.textContent !== texte) consigne.textContent = texte
  }

  // La taille ne change QUE par le curseur
  const changerTaille = (taille) => {
    if (ensemble) ensemble.scale.setScalar(taille / HAUTEUR_MODELE)
  }

  // ===== Étincelles dorées, fines comme de la poussière =====
  const creerTextureEtincelle = () => {
    const toile = document.createElement('canvas')
    toile.width = toile.height = 64
    const ctx = toile.getContext('2d')
    const degrade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    degrade.addColorStop(0, 'rgba(255, 250, 225, 1)')
    degrade.addColorStop(0.15, 'rgba(255, 220, 140, 0.9)')
    degrade.addColorStop(0.5, 'rgba(255, 200, 100, 0.15)')
    degrade.addColorStop(1, 'rgba(255, 200, 100, 0)')
    ctx.fillStyle = degrade
    ctx.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(toile)
  }

  const creerEtincelles = () => {
    const nombre = 220
    const positions = new Float32Array(nombre * 3)
    const graines = new Float32Array(nombre)
    for (let i = 0; i < nombre; i++) {
      const angle = Math.random() * Math.PI * 2
      const hauteur = Math.random() * HAUTEUR_MODELE * 1.05
      const rayon = (1 - hauteur / (HAUTEUR_MODELE * 1.1)) * 1.1 + 0.15 + Math.random() * 0.3
      positions[i * 3] = Math.cos(angle) * rayon
      positions[i * 3 + 1] = hauteur
      positions[i * 3 + 2] = Math.sin(angle) * rayon
      graines[i] = Math.random() * 10
    }
    const geometrie = new THREE.BufferGeometry()
    geometrie.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const materiau = new THREE.PointsMaterial({
      size: 0.025, map: creerTextureEtincelle(), color: 0xffe2a8,
      transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    const points = new THREE.Points(geometrie, materiau)
    points.userData = {base: positions.slice(), graines}
    return points
  }

  const animerEtincelles = (t) => {
    if (!etincelles) return
    const {base, graines} = etincelles.userData
    const pos = etincelles.geometry.attributes.position.array
    for (let i = 0; i < graines.length; i++) {
      pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.6 + graines[i]) * 0.1
    }
    etincelles.geometry.attributes.position.needsUpdate = true
    etincelles.rotation.y = t * 0.05
  }

  // ===== Mise en place de la scène =====
  const initXrScene = ({scene, camera, renderer}) => {
    // Rendu plus « cinéma » et reflets réalistes
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    // Lumières
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2a20, 1.2))
    soleil = new THREE.DirectionalLight(0xffffff, 1.8)
    soleil.castShadow = true
    soleil.shadow.mapSize.set(1024, 1024)
    Object.assign(soleil.shadow.camera, {left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 15})
    scene.add(soleil)
    scene.add(soleil.target)

    // Ombre douce sous le sapin (elle suit le sapin)
    const geometrieOmbre = new THREE.PlaneGeometry(4, 4)
    geometrieOmbre.rotateX(-Math.PI / 2)
    ombre = new THREE.Mesh(geometrieOmbre, new THREE.ShadowMaterial({opacity: 0.35}))
    ombre.receiveShadow = true
    ombre.visible = false
    scene.add(ombre)

    // Anneau de visée
    const geometrieRepere = new THREE.RingGeometry(0.22, 0.3, 48)
    geometrieRepere.rotateX(-Math.PI / 2)
    repere = new THREE.Mesh(
      geometrieRepere,
      new THREE.MeshBasicMaterial({color: COULEUR_ATTENTE, transparent: true, opacity: 0.9})
    )
    repere.visible = false
    scene.add(repere)

    // Le sapin
    ensemble = new THREE.Group()
    ensemble.visible = false
    scene.add(ensemble)
    new GLTFLoader().load('./models/sapin.glb', (gltf) => {
      modeleSapin = gltf.scene
      modeleSapin.traverse((objet) => {
        if (!objet.isMesh) return
        objet.castShadow = true
        const nom = `${objet.name} ${objet.parent ? objet.parent.name : ''}`.toLowerCase()
        const m = objet.material.clone()
        if (nom.includes('lights')) {
          // Les ampoules brillent avec leur propre couleur
          m.emissive = new THREE.Color(0xffffff)
          m.emissiveMap = m.map
          m.emissiveIntensity = 1
          materiauLumieres = m
        } else if (nom.includes('ornaments') || nom.includes('star')) {
          // Boules et étoile brillantes
          m.roughness = 0.35
          m.metalness = 0.4
          if (nom.includes('star')) {
            m.emissive = new THREE.Color(0xD9A441)
            m.emissiveIntensity = 0.4
          }
        } else {
          // Feuillage et guirlande mats
          m.roughness = 0.85
          m.metalness = 0
        }
        objet.material = m
      })
      ensemble.add(modeleSapin)
      etincelles = creerEtincelles()
      ensemble.add(etincelles)
      changerTaille(TAILLE_DEPART)
    })

    camera.position.set(0, HAUTEUR_TELEPHONE, 0)
    creerInterface()
  }

  // ===== Lisser les tremblements du suivi =====
  const lisserCamera = (camera) => {
    if (!cameraLissee.prete) {
      cameraLissee.position.copy(camera.position)
      cameraLissee.rotation.copy(camera.quaternion)
      cameraLissee.prete = true
      return
    }
    const ecart = cameraLissee.position.distanceTo(camera.position)
    const angle = cameraLissee.rotation.angleTo(camera.quaternion)
    const suiviPosition = Math.min(1, Math.max(LISSAGE, ecart / SEUIL_DEPLACEMENT))
    const suiviRotation = Math.min(1, Math.max(LISSAGE, angle / SEUIL_ROTATION))
    cameraLissee.position.lerp(camera.position, suiviPosition)
    cameraLissee.rotation.slerp(camera.quaternion, suiviRotation)
    camera.position.copy(cameraLissee.position)
    camera.quaternion.copy(cameraLissee.rotation)
    camera.updateMatrixWorld(true)
  }

  // ===== Viser le sol =====
  const viser = (camera) => {
    let point = null
    let type = 'aucun'

    // 1. On demande à 8th Wall ce qu'il voit au centre de l'écran
    if (typeof XR8.XrController.hitTest === 'function') {
      const impacts = XR8.XrController.hitTest(0.5, 0.5, ['FEATURE_POINT'])
      const choix = impacts.find((i) => i.type === 'DETECTED_SURFACE') ||
                    impacts.find((i) => i.type === 'ESTIMATED_SURFACE')
      if (choix) {
        point = pointVise.set(choix.position.x, choix.position.y, choix.position.z)
        type = choix.type
      }
    }

    // 2. Sinon, on vise le sol estimé (méthode des exemples officiels 8th Wall)
    if (!point) {
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera)
      if (raycaster.ray.intersectPlane(solVirtuel, pointVise)) {
        point = pointVise
        type = 'SOL_VIRTUEL'
      }
    }

    // 3. Visée valide : on regarde vers le bas, pas trop loin, avec un suivi correct
    let valide = false
    let distance = 0
    if (point) {
      camera.getWorldDirection(direction)
      distance = camera.position.distanceTo(point)
      const regardeVersLeBas = direction.y < -0.35
      valide = suiviOk && regardeVersLeBas && distance <= DISTANCE_MAX
    }
    return {point, valide, type, distance}
  }

  // ===== Recoller le sapin au sol détecté sous lui =====
  const recollerAuSol = (camera) => {
    if (mode === MODE_POSE || mode === MODE_DEPLACEMENT || !ensemble.visible) return
    if (typeof XR8.XrController.hitTest !== 'function') return

    projete.copy(ensemble.position).project(camera)
    const x = (projete.x + 1) / 2
    const y = (1 - projete.y) / 2
    if (projete.z > 1 || x < 0.05 || x > 0.95 || y < 0.05 || y > 0.95) return

    const impacts = XR8.XrController.hitTest(x, y, ['FEATURE_POINT'])
    const sol = impacts.find((i) => i.type === 'DETECTED_SURFACE') ||
                impacts.find((i) => i.type === 'ESTIMATED_SURFACE')
    if (!sol) return

    const ecartHorizontal = Math.hypot(sol.position.x - ensemble.position.x, sol.position.z - ensemble.position.z)
    if (ecartHorizontal > 0.5) return

    ensemble.position.y += (sol.position.y - ensemble.position.y) * 0.05
    ombre.position.y = ensemble.position.y
  }

  // ===== Poser le sapin (et le fixer) =====
  const poserSapin = () => {
    if (!ensemble || !viseeValide) return
    ensemble.position.set(repere.position.x, repere.position.y - 0.01, repere.position.z)
    ensemble.visible = true
    ombre.position.copy(ensemble.position)
    ombre.visible = true
    soleil.position.set(ensemble.position.x + 2, ensemble.position.y + 6, ensemble.position.z + 3)
    soleil.target.position.copy(ensemble.position)
    panneauTaille.style.display = 'block'
    mode = MODE_POSE_FAITE
  }

  // ===== Le toucher a-t-il visé le sapin ? =====
  const toucheLeSapin = (event, camera) => {
    if (!modeleSapin || !ensemble.visible) return false
    const doigt = event.touches[0]
    pointTouche.set(
      (doigt.clientX / window.innerWidth) * 2 - 1,
      -(doigt.clientY / window.innerHeight) * 2 + 1
    )
    raycaster.setFromCamera(pointTouche, camera)
    return raycaster.intersectObject(modeleSapin, true).length > 0
  }

  // ===== Messages selon l'état du suivi =====
  const messageSuivi = () => {
    if (raisonSuivi === 'EXCESSIVE_MOTION') return 'Bougez plus lentement'
    if (raisonSuivi === 'INSUFFICIENT_FEATURES' || raisonSuivi === 'INSUFFICIENT_LIGHT') {
      return 'Visez un sol plus éclairé ou avec des motifs (tapis, parquet)'
    }
    if (raisonSuivi === 'INITIALIZING' && echelleReelle) {
      return "Mesure de la pièce : visez le sol et déplacez lentement le téléphone d'environ un mètre, de gauche à droite."
    }
    return 'Bougez doucement le téléphone de gauche à droite pour scanner la pièce'
  }

  return {
    name: 'xmar-sapin',

    onStart: ({canvas}) => {
      const {scene, camera, renderer} = XR8.Threejs.xrScene()
      initXrScene({scene, camera, renderer})
      debut = performance.now() / 1000

      // Empêche le défilement et le zoom de la page
      canvas.addEventListener('touchmove', (event) => {
        event.preventDefault()
      })

      // Aligne le suivi 8th Wall sur notre caméra
      XR8.XrController.updateCameraProjectionMatrix(
        {origin: camera.position, facing: camera.quaternion}
      )

      // Ce que fait un toucher dépend de l'état
      canvas.addEventListener('touchstart', (event) => {
        if (event.touches.length !== 1) return
        if (mode === MODE_POSE || mode === MODE_DEPLACEMENT) {
          poserSapin()
        } else if (mode === MODE_POSE_FAITE && toucheLeSapin(event, camera)) {
          mode = MODE_QUESTION
          bulleChoix.style.display = 'block'
        }
      }, true)
    },

    onUpdate: () => {
      if (!repere) return
      const {camera} = XR8.Threejs.xrScene()
      const t = performance.now() / 1000
      const onVise = mode === MODE_POSE || mode === MODE_DEPLACEMENT

      // 1. Adoucir les tremblements avant tout le reste
      lisserCamera(camera)

      // 2. Anneau de visée : seulement quand on pose ou déplace le sapin
      const visee = viser(camera)
      viseeValide = onVise && visee.valide
      repere.visible = onVise && !!visee.point && suiviOk
      if (repere.visible) {
        repere.position.set(visee.point.x, visee.point.y + 0.01, visee.point.z)
        repere.material.color.setHex(viseeValide ? COULEUR_OK : COULEUR_ATTENTE)
        const pulsation = 1 + Math.sin(t * 4) * 0.05
        repere.scale.set(pulsation, 1, pulsation)
      }

      // 3. Garder le sapin posé bien collé au sol
      recollerAuSol(camera)

      // 4. Si la mesure de la pièce n'aboutit pas, on passe tout seul en mode simple
      const calibrageEnCours = echelleReelle && raisonSuivi === 'INITIALIZING'
      if (calibrageEnCours && debutCalibrage === null) debutCalibrage = t
      if (!calibrageEnCours) debutCalibrage = null
      if (calibrageEnCours && !bascule && t - debutCalibrage > DELAI_SECOURS) {
        bascule = true
        setTimeout(() => {
          window.location.search = '?mode=simple'
        }, 2500)
      }

      // 5. Bulle de consigne
      const conseilsDemarrage = !echelleReelle && mode === MODE_POSE && debut !== null && t - debut < DUREE_CONSEILS
      if (mode === MODE_QUESTION) {
        ecrireConsigne('')
      } else if (bascule) {
        ecrireConsigne("La mesure de la pièce n'aboutit pas sur ce téléphone : on passe en mode simple, un instant…")
      } else if (conseilsDemarrage) {
        ecrireConsigne('Pour un sapin bien stable : une pièce éclairée, un sol avec des motifs et des gestes lents.')
      } else if (onVise && !suiviOk) {
        ecrireConsigne(messageSuivi())
      } else if (mode === MODE_POSE) {
        ecrireConsigne(viseeValide
          ? "Touchez l'écran pour poser le sapin"
          : "Visez le sol devant vous : l'anneau deviendra vert")
      } else if (mode === MODE_DEPLACEMENT) {
        ecrireConsigne(viseeValide
          ? "Touchez l'écran pour poser le sapin ici"
          : "Visez le nouvel emplacement : l'anneau deviendra vert")
      } else if (raisonSuivi === 'EXCESSIVE_MOTION') {
        ecrireConsigne('Doucement… des gestes lents aident le sapin à rester bien en place.')
      } else {
        ecrireConsigne('Votre sapin est installé. Tournez autour doucement, ou touchez-le pour le déplacer.')
      }

      // 6. Ambiance : ampoules qui scintillent et étincelles
      if (materiauLumieres) {
        materiauLumieres.emissiveIntensity = 0.9 + Math.sin(t * 2.3) * 0.3 + Math.sin(t * 5.1) * 0.2
      }
      animerEtincelles(t)

      if (zoneDebug) {
        zoneDebug.textContent = `échelle: ${window.XMAR_ECHELLE} | mode: ${mode} | suivi: ${etatSuivi || 'NORMAL'} ${raisonSuivi} | sol: ${visee.type} | ${visee.distance.toFixed(1)} m`
      }
    },

    // État du suivi envoyé par 8th Wall
    listeners: [
      {
        event: 'reality.trackingstatus',
        process: ({detail}) => {
          etatSuivi = detail.status
          raisonSuivi = detail.reason || ''
          const raisonsBloquantes = ['INITIALIZING', 'EXCESSIVE_MOTION', 'INSUFFICIENT_FEATURES', 'INSUFFICIENT_LIGHT']
          suiviOk = !(detail.status === 'LIMITED' && raisonsBloquantes.includes(raisonSuivi))
        },
      },
    ],
  }
}