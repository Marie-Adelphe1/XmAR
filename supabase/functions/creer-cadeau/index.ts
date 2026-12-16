import {aleatoire, base, empreinte, filtrer, lireJson, repondre, SEAU, traceIp} from '../_shared/outils.ts'

const FORMATS_VOIX: Record<string, string> = {'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg'}
const FORMATS_PHOTO: Record<string, string> = {'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png'}
const LIMITE_PAR_HEURE = 10

const ouvertureNoel = () => {
  const noel = new Date(`${new Date().getUTCFullYear()}-12-24T23:00:00Z`)
  return noel > new Date() ? noel.toISOString() : null
}

Deno.serve(async (req) => {
  const refus = filtrer(req)
  if (refus) return refus
  const corps = await lireJson(req)
  if (!corps) return repondre(req, 400, {erreur: 'format'})

  const expediteur = String(corps.expediteur ?? '').trim()
  const texte = String(corps.texte ?? '').trim()
  const voix = corps.voix ? String(corps.voix) : ''
  const photos = Array.isArray(corps.photos) ? corps.photos.map(String) : []
  const langue = corps.langue === 'en' ? 'en' : 'fr'
  const ouvrirLe = corps.noel === true ? ouvertureNoel() : null

  if (!expediteur || expediteur.length > 40) return repondre(req, 400, {erreur: 'expediteur'})
  if (texte.length > 300) return repondre(req, 400, {erreur: 'texte'})
  if (voix && !FORMATS_VOIX[voix]) return repondre(req, 400, {erreur: 'voix'})
  if (photos.length > 2 || photos.some((p) => !FORMATS_PHOTO[p])) return repondre(req, 400, {erreur: 'photos'})
  if (!texte && !voix && !photos.length) return repondre(req, 400, {erreur: 'vide'})

  const db = base()
  const trace = await traceIp(req)
  const depuis = new Date(Date.now() - 3600_000).toISOString()
  const {count} = await db.from('cadeaux').select('id', {count: 'exact', head: true}).eq('createur_empreinte', trace).gte('cree_le', depuis)
  if ((count ?? 0) >= LIMITE_PAR_HEURE) return repondre(req, 429, {erreur: 'limite'})

  const id = crypto.randomUUID()
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
  const jeton = aleatoire(24)
  const cheminVoix = voix ? `${id}/voix.${FORMATS_VOIX[voix]}` : null
  const cheminsPhotos = photos.map((p, i) => `${id}/photo-${i + 1}.${FORMATS_PHOTO[p]}`)

  const {error} = await db.from('cadeaux').insert({
    id,
    expediteur,
    texte: texte || null,
    voix: cheminVoix,
    photos: cheminsPhotos,
    langue,
    code_hash: await empreinte(`${id}:${code}`),
    jeton_hash: await empreinte(jeton),
    createur_empreinte: trace,
    ouvrir_le: ouvrirLe,
  })
  if (error) {
    console.error('creation', error)
    return repondre(req, 500, {erreur: 'creation'})
  }

  const envois: {chemin: string; jeton: string}[] = []
  for (const chemin of [cheminVoix, ...cheminsPhotos].filter(Boolean) as string[]) {
    const {data, error: erreurEnvoi} = await db.storage.from(SEAU).createSignedUploadUrl(chemin)
    if (erreurEnvoi || !data) {
      console.error('envoi', erreurEnvoi)
      return repondre(req, 500, {erreur: 'envoi'})
    }
    envois.push({chemin, jeton: data.token})
  }

  return repondre(req, 200, {id, code, jeton, envois})
})