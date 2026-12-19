# XmAR - Christmas AR

**Un sapin de Noël en réalité augmentée, directement dans le navigateur, sous lequel on se glisse des cadeaux.**

[xmar2026.vercel.app](https://xmar2026.vercel.app) · à ouvrir sur un téléphone

XmAR pose un sapin de Noël au sol de votre pièce, sans application à installer. Sous le sapin attend un premier cadeau, celui d'Ama. Chacun peut ensuite offrir un cadeau à une ou plusieurs personnes qui lui sont chères : un message vocal, une ou deux photos qui deviennent des figurines 3D en relief, et un petit mot. Le destinataire reçoit un lien et un code, et le cadeau vient se poser sous son propre sapin.

Le projet est volontairement éphémère, comme la magie de Noël : chaque cadeau se lit trois fois, puis son contenu est effacé. Il reste au pied du sapin, en souvenir.

## Ce que fait l'application

- **Réalité augmentée dans le navigateur** : suivi de l'espace (SLAM) avec le moteur open source 8th Wall, y compris sur les téléphones sans ARCore et sur iPhone.
- **Un sapin réglable** : posé au sol, redimensionnable, déplaçable, avec étincelles animées et ombre douce.
- **Le cadeau d'Ama** : une figurine animée, une voix sous-titrée, puis les actions (offrir, laisser un avis, en savoir plus).
- **Offrir** : enregistrement de la voix dans le navigateur, photos prises sur le moment ou choisies dans la galerie, compression côté téléphone, message prêt à partager.
- **Figurines 3D** : détourage des photos directement dans le téléphone de l'expéditeur, puis figurine bombée avec tranche, dos signé et rotation au doigt.
- **Recevoir** : saisie du code, cadeau attaché à un seul téléphone, rangement des cadeaux autour du sapin, compteur et liste « Mes cadeaux ».
- **Téléchargement** : carte souvenir générée dans le navigateur et message vocal converti en WAV.
- **Français et anglais**, selon la langue du téléphone.

## Vie privée

- Aucun compte : le sapin vit dans le navigateur, relié au serveur par une clé anonyme et chiffrée.
- Le code d'un cadeau n'est jamais stocké en clair, et cinq erreurs bloquent l'ouverture pendant 15 minutes.
- La voix, les photos et le texte sont effacés 15 minutes après la troisième lecture ou après le téléchargement. Un cadeau jamais ouvert est supprimé au bout de 30 jours.
- Après effacement, seuls la couleur du cadeau, le prénom de l'expéditeur et la date sont conservés, pour pouvoir reconstruire le sapin.

## Technologies

| Rôle | Outil |
|---|---|
| Réalité augmentée | [8th Wall](https://8thwall.org) : XR Engine (binaire distribué) et outils open source |
| Rendu 3D | [Three.js](https://threejs.org) |
| Build et serveur de développement | [Vite](https://vite.dev) |
| Base de données, stockage, fonctions serveur | [Supabase](https://supabase.com) (Postgres, Storage, Edge Functions, pg_cron) |
| Détourage des photos | U²-Net (u2netp) avec [ONNX Runtime Web](https://onnxruntime.ai) |
| Voix d'Ama | [Piper](https://github.com/rhasspy/piper), voix française « siwis » |
| Optimisation du modèle 3D | [glTF Transform](https://gltf-transform.dev) |
| Hébergement | [Vercel](https://vercel.com) |

## Lancer le projet

Prérequis : Node.js 20 ou plus, et un projet Supabase.

```bash
npm install
cp .env.example .env
npm run serve
```

Le fichier `.env` contient les deux valeurs publiques du projet Supabase :

```
VITE_SUPABASE_URL=https://<projet>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

La caméra et le micro exigent le HTTPS : ouvrez le serveur de développement depuis un téléphone via une adresse sécurisée (GitHub Codespaces, ngrok ou équivalent).

### Côté Supabase

1. Exécuter `supabase/schema.sql` dans l'éditeur SQL.
2. Déployer les fonctions :
   ```bash
   npx supabase login
   npx supabase link --project-ref <projet>
   npx supabase functions deploy --no-verify-jwt --use-api
   ```
3. Programmer le nettoyage automatique : créer le secret `NETTOYAGE_CLE` (`npx supabase secrets set NETTOYAGE_CLE=...`), puis lancer la fin commentée de `schema.sql` avec la même clé.
4. Vérifier le tout avec `./scripts/tester-cadeaux.sh`.

La clé secrète de Supabase n'apparaît jamais dans ce dépôt : les fonctions la reçoivent de la plateforme.

## Crédits

- Moteur de réalité augmentée : 8th Wall XR Engine, © 2026 Niantic Spatial, Inc., utilisé sous la [XR Engine License Agreement](https://github.com/8thwall/engine/blob/main/LICENSE), fourni sans garantie.
- Base du projet, XRExtras et landing page : [8th Wall](https://8thwall.org), licence MIT.
- Sapin : « 2.5k Followers Christmas Special » par [Mateusz Woliński](https://sketchfab.com/jeandiz), licence [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/), modifié.
- Ancien sapin (version de secours) : « Stylized Christmas Tree » par WillowBoxArt, licence CC BY 4.0, modifié.
- Musique : « We Wish You a Merry Christmas » par abydos_music, Pixabay Content License.
- Voix : synthèse Piper, voix « siwis », licence CC BY 4.0.
- Détourage : modèle U²-Net (u2netp), Xuebin Qin et al., licence Apache 2.0.

Le détail figure dans [CREDITS.md](CREDITS.md).

## Licence

© 2026 Marie-Adelphe Aguessy. Tous droits réservés. Le code est public pour consultation uniquement : voir [LICENSE](LICENSE). Les éléments de tiers gardent leur propre licence (voir Crédits).

## Autrice

Conçu et développé par **Marie-Adelphe AGUESSY** [@XmARbyAma](https://xmar2026.vercel.app)

---

## English

**XmAR is a web-based augmented reality Christmas tree you can place in your room, and under which people leave each other gifts:** a voice message, photos turned into 3D figurines, and a short note. Gifts are protected by a one-time link and a code, can be played three times, and are then erased. Built with the 8th Wall XR Engine (© Niantic Spatial, Inc., XR Engine License Agreement), Three.js, Vite and Supabase, with in-browser photo cut-out (U²-Net on ONNX Runtime Web). Try it on a phone at [xmar2026.vercel.app](https://xmar2026.vercel.app).
