import {createClient} from 'npm:@supabase/supabase-js@2'

const ORIGINES = [/^https:\/\/xmar2026\.vercel\.app$/, /^https:\/\/xmar[\w-]*\.vercel\.app$/, /\.app\.github\.dev$/, /^http:\/\/localhost(:\d+)?$/]
const LIMITE_PAR_HEURE = 5
const DELAI_MINIMUM = 3000

const entetes = (origine: string | null) => ({
  'Access-Control-Allow-Origin': origine && ORIGINES.some((r) => r.test(origine)) ? origine : 'https://xmar2026.vercel.app',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Vary': 'Origin',
})

const reponse = (statut: number, corps: Record<string, unknown>, origine: string | null) =>
  new Response(JSON.stringify(corps), {status: statut, headers: {...entetes(origine), 'Content-Type': 'application/json'}})

const empreinte = async (texte: string) => {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte))
  return Array.from(new Uint8Array(octets)).map((o) => o.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  const origine = req.headers.get('origin')
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: entetes(origine)})
  if (req.method !== 'POST') return reponse(405, {erreur: 'methode'}, origine)
  if (!origine || !ORIGINES.some((r) => r.test(origine))) return reponse(403, {erreur: 'origine'}, origine)

  let donnees: FormData
  try {
    donnees = await req.formData()
  } catch {
    return reponse(400, {erreur: 'format'}, origine)
  }

  const champ = (nom: string) => String(donnees.get(nom) ?? '').trim()
  if (champ('website')) return reponse(200, {ok: true}, origine)
  const ouvertA = Number(champ('t'))
  if (!ouvertA || Date.now() - ouvertA < DELAI_MINIMUM) return reponse(200, {ok: true}, origine)

  const nom = champ('name')
  const email = champ('email')
  const message = champ('message')
  const langue = champ('lang') === 'en' ? 'en' : 'fr'
  if (!nom || nom.length > 80) return reponse(400, {erreur: 'nom'}, origine)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) return reponse(400, {erreur: 'email'}, origine)
  if (!message || message.length > 2000) return reponse(400, {erreur: 'message'}, origine)

  let cleSecrete = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  try {
    cleSecrete = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? cleSecrete
  } catch {}
  const db = createClient(Deno.env.get('SUPABASE_URL')!, cleSecrete, {auth: {persistSession: false}})
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
  const trace = await empreinte(`${ip}|${Deno.env.get('SUPABASE_URL')}`)

  const depuis = new Date(Date.now() - 3600_000).toISOString()
  const {count, error: erreurComptage} = await db.from('avis').select('id', {count: 'exact', head: true}).eq('empreinte', trace).gte('created_at', depuis)
  if (erreurComptage) console.error('comptage', erreurComptage)
  if ((count ?? 0) >= LIMITE_PAR_HEURE) return reponse(429, {erreur: 'limite'}, origine)

  const {error} = await db.from('avis').insert({nom, email, message, langue, empreinte: trace})
  if (error) {
    console.error('enregistrement', error)
    return reponse(500, {erreur: 'enregistrement', code: error.code}, origine)
  }
  return reponse(200, {ok: true}, origine)
})