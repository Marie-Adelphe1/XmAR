import {base, DELAI_EFFACEMENT_MINUTES, empreinteAppareil, estUuid, filtrer, lireJson, repondre} from '../_shared/outils.ts'

Deno.serve(async (req) => {
  const refus = filtrer(req)
  if (refus) return refus
  const corps = await lireJson(req)
  const appareil = corps ? await empreinteAppareil(corps.appareil) : null
  if (!corps || !estUuid(corps.id) || !appareil) return repondre(req, 400, {erreur: 'format'})

  const db = base()
  const {data} = await db.from('cadeaux')
    .update({lectures_restantes: 0, a_effacer_apres: new Date(Date.now() + DELAI_EFFACEMENT_MINUTES * 60_000).toISOString()})
    .eq('id', corps.id).eq('appareil_hash', appareil).eq('contenu_efface', false)
    .or(`ouvrir_le.is.null,ouvrir_le.lte.${new Date().toISOString()}`)
    .select('id').maybeSingle()
  if (!data) return repondre(req, 404, {erreur: 'introuvable'})
  return repondre(req, 200, {ok: true})
})
