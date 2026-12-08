import {createClient} from '@supabase/supabase-js'

const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL
const CLE_PUBLIQUE = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const CLE_APPAREIL = 'xmar-appareil'

let client = null
const supabase = () => {
  if (!client) client = createClient(URL_SUPABASE, CLE_PUBLIQUE, {auth: {persistSession: false}})
  return client
}

export const cleAppareil = () => {
  try {
    let cle = localStorage.getItem(CLE_APPAREIL)
    if (!cle) {
      const octets = crypto.getRandomValues(new Uint8Array(32))
      cle = btoa(String.fromCharCode(...octets)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
      localStorage.setItem(CLE_APPAREIL, cle)
    }
    return cle
  } catch (e) {
    return null
  }
}

export const appeler = async (fonction, corps) => {
  const reponse = await fetch(`${URL_SUPABASE}/functions/v1/${fonction}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(corps),
  })
  let donnees = {}
  try { donnees = await reponse.json() } catch (e) {}
  return {ok: reponse.ok, statut: reponse.status, donnees}
}

export const envoyerFichier = async (chemin, jeton, fichier) => {
  const {error} = await supabase().storage.from('cadeaux').uploadToSignedUrl(chemin, jeton, fichier, {contentType: fichier.type})
  if (error) throw error
}
