import {createClient} from 'npm:@supabase/supabase-js@2'

const ORIGINES = [/^https:\/\/xmar[\w-]*\.vercel\.app$/, /\.app\.github\.dev$/, /^http:\/\/localhost(:\d+)?$/]

export const originePermise = (origine: string | null) => !!origine && ORIGINES.some((r) => r.test(origine))

const entetes = (origine: string | null) => ({
  'Access-Control-Allow-Origin': originePermise(origine) ? origine! : 'https://xmar2026.vercel.app',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Vary': 'Origin',
})

export const repondre = (req: Request, statut: number, corps: Record<string, unknown>) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: {...entetes(req.headers.get('origin')), 'Content-Type': 'application/json'},
  })

export const filtrer = (req: Request) => {
  const origine = req.headers.get('origin')
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: entetes(origine)})
  if (req.method !== 'POST') return repondre(req, 405, {erreur: 'methode'})
  if (!originePermise(origine)) return repondre(req, 403, {erreur: 'origine'})
  return null
}

export const lireJson = async (req: Request): Promise<Record<string, unknown> | null> => {
  try {
    const corps = await req.json()
    return corps && typeof corps === 'object' ? corps : null
  } catch {
    return null
  }
}

export const empreinte = async (texte: string) => {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte))
  return Array.from(new Uint8Array(octets)).map((o) => o.toString(16).padStart(2, '0')).join('')
}

export const egal = (a: string, b: string) => {
  if (a.length !== b.length) return false
  let difference = 0
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

export const aleatoire = (octets: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(octets))).map((o) => o.toString(16).padStart(2, '0')).join('')

export const traceIp = (req: Request) =>
  empreinte(`${(req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()}|${Deno.env.get('SUPABASE_URL')}`)

export const empreinteAppareil = (appareil: unknown) =>
  typeof appareil === 'string' && /^[A-Za-z0-9_-]{32,128}$/.test(appareil)
    ? empreinte(`${appareil}|${Deno.env.get('SUPABASE_URL')}`)
    : Promise.resolve(null)

export const estUuid = (valeur: unknown) =>
  typeof valeur === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valeur)

export const base = () => {
  let cle = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  try {
    cle = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? cle
  } catch {}
  return createClient(Deno.env.get('SUPABASE_URL')!, cle, {auth: {persistSession: false}})
}

export const SEAU = 'cadeaux'
export const LECTURES = 3
export const DELAI_EFFACEMENT_MINUTES = 15
