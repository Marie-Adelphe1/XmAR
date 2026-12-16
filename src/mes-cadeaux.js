import {appeler, cleAppareil} from './serveur'

const CLE_LISTE = 'xmar-cadeaux'
const CLE_NOUVEAU = 'xmar-nouveau'

export const PALETTE = [
  ['#3F6B4E', '#D9A441'], ['#D9A441', '#B8232F'], ['#F3965C', '#521119'], ['#3B6E8F', '#D9A441'],
  ['#B26C4D', '#F6EBDD'], ['#6B4E8F', '#D9A441'], ['#D98BA0', '#F6EBDD'], ['#2F7D78', '#D9A441'],
  ['#521119', '#D9A441'], ['#8FAF6A', '#B8232F'], ['#E0C9A6', '#B8232F'], ['#4A4A7A', '#D9A441'],
  ['#C46A3A', '#F6EBDD'], ['#7A9CC6', '#F6EBDD'],
]

export const rubanPour = (couleur) => (PALETTE.find(([c]) => c.toLowerCase() === String(couleur).toLowerCase()) || [null, '#D9A441'])[1]

export const lireListe = () => {
  try { return JSON.parse(localStorage.getItem(CLE_LISTE) || '[]') } catch (e) { return [] }
}

const ecrireListe = (liste) => {
  try { localStorage.setItem(CLE_LISTE, JSON.stringify(liste)) } catch (e) {}
}

export const choisirCouleur = () => {
  const prises = new Set(lireListe().map((c) => String(c.couleur).toLowerCase()))
  const libre = PALETTE.find(([c]) => !prises.has(c.toLowerCase()))
  return libre ? libre[0] : PALETTE[lireListe().length % PALETTE.length][0]
}

export const enregistrer = (cadeau) => {
  const liste = lireListe()
  const i = liste.findIndex((c) => c.id === cadeau.id)
  if (i === -1) liste.push({ouvert: false, ...cadeau})
  else liste[i] = {...liste[i], ...cadeau}
  ecrireListe(liste)
}

export const enAttente = (cadeau) => Boolean(cadeau.ouvrir_le) && new Date(cadeau.ouvrir_le) > new Date()

export const joursAvant = (date) => Math.max(1, Math.ceil((new Date(date) - new Date()) / 86_400_000))

export const aOuvrir = (cadeau) => !cadeau.ouvert && cadeau.lectures_restantes > 0 && !enAttente(cadeau)

export const nouveau = {
  lire: () => { try { return localStorage.getItem(CLE_NOUVEAU) } catch (e) { return null } },
  ecrire: (id) => { try { id ? localStorage.setItem(CLE_NOUVEAU, id) : localStorage.removeItem(CLE_NOUVEAU) } catch (e) {} },
}

export const synchroniser = async () => {
  const appareil = cleAppareil()
  if (!appareil) return lireListe()
  const reponse = await appeler('mes-cadeaux', {appareil}).catch(() => null)
  if (!reponse || !reponse.ok) return lireListe()
  for (const c of reponse.donnees.cadeaux || []) {
    const local = lireListe().find((l) => l.id === c.id)
    enregistrer({...c, couleur: c.couleur || local?.couleur || choisirCouleur(), ouvert: local?.ouvert ?? c.lectures_restantes < 3})
  }
  return lireListe()
}
