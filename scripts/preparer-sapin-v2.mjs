import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { center, flatten, join, prune, simplifyPrimitive, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const SOURCE = 'sources/sapin2/scene.gltf';
const SORTIE = 'public/models/sapin-v2.glb';
const HAUTEUR = 3.332;
const ELARGIR = 1.2;

const GROUPES = {
  stand: 'Pied',
  star: 'Star',
  bulbs: 'Ornaments',
  lights: 'Lights',
  'Plane.002': 'Tree',
};

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(SOURCE);
const racine = doc.getRoot();

const groupeDe = (noeud) => {
  let n = noeud;
  while (n) {
    if (n.getName() === 'gifts') return 'gifts';
    if (GROUPES[n.getName()]) return n.getName();
    n = n.getParentNode();
  }
  return null;
};

const copies = new Map();
const materiauPour = (materiau, nom) => {
  const cle = `${materiau.getName()}|${nom}`;
  if (!copies.has(cle)) copies.set(cle, materiau.clone().setName(nom));
  return copies.get(cle);
};

for (const noeud of racine.listNodes()) {
  const mesh = noeud.getMesh();
  if (!mesh) continue;
  const groupe = groupeDe(noeud);
  if (groupe === 'gifts' || !groupe) {
    noeud.setMesh(null);
    continue;
  }
  for (const prim of mesh.listPrimitives()) {
    const materiau = prim.getMaterial();
    let nom = GROUPES[groupe];
    if (groupe === 'lights' && materiau.getName() !== 'decorations') nom = 'Fil';
    if (groupe === 'Plane.002' && materiau.getName() === 'pie.002') nom = 'Tapis';
    prim.setMaterial(materiauPour(materiau, nom));
  }
}

const feuillage = racine.listMaterials().find((m) => m.getName() === 'Tree');
feuillage.setAlphaMode('MASK').setAlphaCutoff(0.5).setDoubleSided(true);

feuillage.setBaseColorFactor([0.62, 0.72, 0.56, 1]);

const lumieres = racine.listMaterials().find((m) => m.getName() === 'Lights');
lumieres.setBaseColorTexture(lumieres.getEmissiveTexture());

for (const m of racine.listMaterials()) m.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]);

racine.listMaterials().find((m) => m.getName() === 'Star').setBaseColorFactor([0.95, 0.58, 0.1, 1]);

await doc.transform(prune(), flatten(), join({ keepNamed: false }), weld(), prune());

await MeshoptSimplifier.ready;
for (const mesh of racine.listMeshes()) {
  const nom = mesh.listPrimitives()[0].getMaterial().getName();
  mesh.setName(nom);
  for (const noeud of mesh.listParents()) if (noeud.propertyType === 'Node') noeud.setName(nom);
  if (nom === 'Lights' || nom === 'Fil') {
    for (const prim of mesh.listPrimitives()) {
      simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: nom === 'Lights' ? 0.25 : 0.5, error: 0.004 });
    }
  }
}

await doc.transform(center({ pivot: 'below' }));

const scene = racine.getDefaultScene() || racine.listScenes()[0];
const enfants = scene.listChildren();
const sapin = doc.createNode('Sapin');
for (const enfant of enfants) {
  scene.removeChild(enfant);
  sapin.addChild(enfant);
}
scene.addChild(sapin);

let bas = Infinity;
let haut = -Infinity;
for (const noeud of racine.listNodes()) {
  const mesh = noeud.getMesh();
  if (!mesh) continue;
  const monde = noeud.getWorldMatrix();
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION');
    const v = [0, 0, 0];
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, v);
      const y = monde[1] * v[0] + monde[5] * v[1] + monde[9] * v[2] + monde[13];
      bas = Math.min(bas, y);
      haut = Math.max(haut, y);
    }
  }
}
const echelle = HAUTEUR / (haut - bas);
sapin.setScale([echelle * ELARGIR, echelle, echelle * ELARGIR]);
sapin.setRotation([0, Math.SQRT1_2, 0, Math.SQRT1_2]);

await doc.transform(
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 85 }),
  prune(),
);

await io.write(SORTIE, doc);
console.log(`Sapin prêt : ${SORTIE}`);
