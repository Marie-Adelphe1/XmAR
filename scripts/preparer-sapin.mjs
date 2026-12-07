import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, weld, simplify, center } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const GARDER = [
  'ChristmasTree_Tree',
  'ChristmasTree_Garland',
  'ChristmasTree_Ornaments',
  'ChristmasTree_Star',
  'ChristmasTree_Lights',
];

// Réglages de simplification
const RATIO = 0.45;   
const ERREUR = 0.005; 
const io = new NodeIO();
const doc = await io.read('sources/sapin/scene.gltf');


for (const mesh of doc.getRoot().listMeshes()) {
  const aGarder = GARDER.some((mot) => mesh.getName().includes(mot));
  if (!aGarder) mesh.dispose();
}


await MeshoptSimplifier.ready;
await doc.transform(
  prune(),
  dedup(),
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: RATIO, error: ERREUR }),
  center({ pivot: 'below' }),
  prune(),
);


await io.write('public/models/sapin.glb', doc);
console.log('Sapin prêt : public/models/sapin.glb');