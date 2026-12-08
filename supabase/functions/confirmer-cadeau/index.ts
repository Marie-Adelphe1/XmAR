import {base, egal, empreinte, estUuid, filtrer, lireJson, repondre, SEAU} from '../_shared/outils.ts'

Deno.serve(async (req) => {
  const refus = filtrer(req)
  if (refus) return refus
  const corps = await lireJson(req)
  if (!corps || !estUuid(corps.id) || typeof corps.jeton !== 'string') return repondre(req, 400, {erreur: 'format'})

  const db = base()
  const {data: cadeau} = await db.from('cadeaux').select('id, etat, jeton_hash, voix, photos').eq('id', corps.id).maybeSingle()
  if (!cadeau || !egal(cadeau.jeton_hash, await empreinte(corps.jeton))) return repondre(req, 404, {erreur: 'introuvable'})
  if (cadeau.etat !== 'brouillon') return repondre(req, 200, {ok: true})

  const attendus = [cadeau.voix, ...cadeau.photos].filter(Boolean).map((c: string) => c.split('/')[1])
  if (attendus.length) {
    const {data: fichiers} = await db.storage.from(SEAU).list(cadeau.id)
    const presents = new Set((fichiers ?? []).map((f) => f.name))
    if (!attendus.every((nom) => presents.has(nom))) return repondre(req, 409, {erreur: 'fichiers'})
  }

  await db.from('cadeaux').update({etat: 'pret'}).eq('id', cadeau.id).eq('etat', 'brouillon')
  return repondre(req, 200, {ok: true})
})
