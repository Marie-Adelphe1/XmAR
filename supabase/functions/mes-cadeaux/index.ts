import {base, empreinteAppareil, filtrer, lireJson, repondre} from '../_shared/outils.ts'

Deno.serve(async (req) => {
  const refus = filtrer(req)
  if (refus) return refus
  const corps = await lireJson(req)
  const appareil = corps ? await empreinteAppareil(corps.appareil) : null
  if (!appareil) return repondre(req, 400, {erreur: 'format'})

  const {data, error} = await base().from('cadeaux')
    .select('id, expediteur, couleur, reclame_le, lectures_restantes, contenu_efface, ouvrir_le')
    .eq('appareil_hash', appareil).order('reclame_le', {ascending: true}).limit(200)
  if (error) return repondre(req, 500, {erreur: 'lecture'})

  return repondre(req, 200, {
    cadeaux: (data ?? []).map((c) => ({
      id: c.id, expediteur: c.expediteur, couleur: c.couleur, recu_le: c.reclame_le,
      lectures_restantes: c.contenu_efface ? 0 : c.lectures_restantes,
      ouvrir_le: c.ouvrir_le,
    })),
  })
})
