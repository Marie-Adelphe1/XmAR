import {base, egal, SEAU} from '../_shared/outils.ts'

const JOURS_SANS_OUVERTURE = 30
const HEURES_BROUILLON = 24
const PAR_PASSAGE = 200

Deno.serve(async (req) => {
  const cle = Deno.env.get('NETTOYAGE_CLE') ?? ''
  const recue = req.headers.get('x-cle-nettoyage') ?? ''
  if (req.method !== 'POST' || !cle || !egal(cle, recue)) return new Response('Interdit', {status: 403})

  const db = base()
  const maintenant = new Date()
  const fichiers = (c: {voix: string | null; photos: string[]}) => [c.voix, ...c.photos].filter(Boolean) as string[]
  const bilan = {contenus_effaces: 0, jamais_ouverts_supprimes: 0, brouillons_supprimes: 0, erreurs: 0}

  const {data: aEffacer} = await db.from('cadeaux')
    .select('id, voix, photos')
    .eq('contenu_efface', false).lt('a_effacer_apres', maintenant.toISOString())
    .limit(PAR_PASSAGE)
  for (const c of aEffacer ?? []) {
    const chemins = fichiers(c)
    if (chemins.length) {
      const {error} = await db.storage.from(SEAU).remove(chemins)
      if (error) { bilan.erreurs++; continue }
    }
    await db.from('cadeaux')
      .update({texte: null, voix: null, photos: [], contenu_efface: true, lectures_restantes: 0, a_effacer_apres: null})
      .eq('id', c.id)
    bilan.contenus_effaces++
  }

  const supprimer = async (etat: string, avant: Date, compteur: 'jamais_ouverts_supprimes' | 'brouillons_supprimes') => {
    const {data} = await db.from('cadeaux')
      .select('id, voix, photos')
      .eq('etat', etat).lt('cree_le', avant.toISOString())
      .limit(PAR_PASSAGE)
    for (const c of data ?? []) {
      const chemins = fichiers(c)
      if (chemins.length) {
        const {error} = await db.storage.from(SEAU).remove(chemins)
        if (error) { bilan.erreurs++; continue }
      }
      await db.from('cadeaux').delete().eq('id', c.id).eq('etat', etat)
      bilan[compteur]++
    }
  }

  await supprimer('pret', new Date(maintenant.getTime() - JOURS_SANS_OUVERTURE * 86_400_000), 'jamais_ouverts_supprimes')
  await supprimer('brouillon', new Date(maintenant.getTime() - HEURES_BROUILLON * 3_600_000), 'brouillons_supprimes')

  return new Response(JSON.stringify(bilan), {headers: {'Content-Type': 'application/json'}})
})