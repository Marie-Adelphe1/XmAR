import {base, DELAI_EFFACEMENT_MINUTES, empreinteAppareil, estUuid, filtrer, lireJson, repondre, SEAU} from '../_shared/outils.ts'

const VALIDITE_LIENS = 600

Deno.serve(async (req) => {
  const refus = filtrer(req)
  if (refus) return refus
  const corps = await lireJson(req)
  const appareil = corps ? await empreinteAppareil(corps.appareil) : null
  if (!corps || !estUuid(corps.id) || !appareil) return repondre(req, 400, {erreur: 'format'})

  const db = base()
  const {data: cadeau} = await db.from('cadeaux')
    .select('id, expediteur, texte, voix, photos, lectures_restantes, contenu_efface, ouvrir_le')
    .eq('id', corps.id).eq('appareil_hash', appareil).maybeSingle()
  if (!cadeau) return repondre(req, 404, {erreur: 'introuvable'})
  if (cadeau.contenu_efface || cadeau.lectures_restantes <= 0) return repondre(req, 410, {erreur: 'epuise'})
  if (cadeau.ouvrir_le && new Date(cadeau.ouvrir_le) > new Date()) return repondre(req, 425, {erreur: 'trop_tot', ouvrir_le: cadeau.ouvrir_le})

  const restantes = cadeau.lectures_restantes - 1
  const {data: misAJour} = await db.from('cadeaux')
    .update({
      lectures_restantes: restantes,
      a_effacer_apres: restantes === 0 ? new Date(Date.now() + DELAI_EFFACEMENT_MINUTES * 60_000).toISOString() : null,
    })
    .eq('id', cadeau.id).eq('lectures_restantes', cadeau.lectures_restantes)
    .select('id').maybeSingle()
  if (!misAJour) return repondre(req, 409, {erreur: 'reessayer'})

  const lien = async (chemin: string | null) => {
    if (!chemin) return null
    const {data} = await db.storage.from(SEAU).createSignedUrl(chemin, VALIDITE_LIENS)
    return data?.signedUrl ?? null
  }

  return repondre(req, 200, {
    expediteur: cadeau.expediteur,
    texte: cadeau.texte,
    voix: await lien(cadeau.voix),
    photos: (await Promise.all(cadeau.photos.map(lien))).filter(Boolean),
    lectures_restantes: restantes,
  })
})
