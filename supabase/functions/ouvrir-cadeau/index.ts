import {base, egal, empreinte, empreinteAppareil, estUuid, filtrer, lireJson, repondre} from '../_shared/outils.ts'

const ESSAIS = 5
const BLOCAGE_MINUTES = 15

Deno.serve(async (req) => {
  const refus = filtrer(req)
  if (refus) return refus
  const corps = await lireJson(req)
  const appareil = corps ? await empreinteAppareil(corps.appareil) : null
  const code = corps ? String(corps.code ?? '').replace(/\D/g, '') : ''
  const couleur = corps && typeof corps.couleur === 'string' && /^#[0-9a-f]{6}$/i.test(corps.couleur) ? corps.couleur : null
  if (!corps || !estUuid(corps.id) || !appareil || code.length !== 6) return repondre(req, 400, {erreur: 'format'})

  const db = base()
  const {data: cadeau} = await db.from('cadeaux')
    .select('id, etat, code_hash, essais_rates, bloque_jusqua, appareil_hash, expediteur, couleur, reclame_le, lectures_restantes, contenu_efface, ouvrir_le')
    .eq('id', corps.id).maybeSingle()
  if (!cadeau || cadeau.etat === 'brouillon') return repondre(req, 404, {erreur: 'introuvable'})

  const resume = (c: typeof cadeau) => ({
    id: c.id, expediteur: c.expediteur, couleur: c.couleur, recu_le: c.reclame_le,
    lectures_restantes: c.contenu_efface ? 0 : c.lectures_restantes,
    ouvrir_le: c.ouvrir_le,
  })

  if (cadeau.appareil_hash) {
    if (egal(cadeau.appareil_hash, appareil)) return repondre(req, 200, resume(cadeau))
    return repondre(req, 409, {erreur: 'deja_ouvert'})
  }

  if (cadeau.bloque_jusqua && new Date(cadeau.bloque_jusqua) > new Date()) {
    return repondre(req, 429, {erreur: 'bloque', jusqua: cadeau.bloque_jusqua})
  }

  if (!egal(cadeau.code_hash, await empreinte(`${cadeau.id}:${code}`))) {
    const essais = cadeau.essais_rates + 1
    const bloque = essais >= ESSAIS
    await db.from('cadeaux').update({
      essais_rates: bloque ? 0 : essais,
      bloque_jusqua: bloque ? new Date(Date.now() + BLOCAGE_MINUTES * 60_000).toISOString() : null,
    }).eq('id', cadeau.id)
    return repondre(req, 401, {erreur: bloque ? 'bloque' : 'code', essais_restants: bloque ? 0 : ESSAIS - essais})
  }

  const {data: reclame} = await db.from('cadeaux')
    .update({etat: 'reclame', appareil_hash: appareil, couleur, reclame_le: new Date().toISOString(), essais_rates: 0, bloque_jusqua: null})
    .eq('id', cadeau.id).is('appareil_hash', null)
    .select('id, expediteur, couleur, reclame_le, lectures_restantes, contenu_efface, ouvrir_le').maybeSingle()
  if (!reclame) return repondre(req, 409, {erreur: 'deja_ouvert'})
  return repondre(req, 200, resume(reclame as typeof cadeau))
})
