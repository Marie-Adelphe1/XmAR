#!/usr/bin/env bash
set -e
source .env
F="$VITE_SUPABASE_URL/functions/v1"
O="Origin: http://localhost:8080"
J="Content-Type: application/json"
champ() { python3 -c "import sys, json; print(json.load(sys.stdin).get('$1', ''))"; }
appel() { curl -s -X POST "$F/$1" -H "$O" -H "$J" -d "$2"; echo; }

APPAREIL_A=$(python3 -c "import secrets; print(secrets.token_urlsafe(32))")
APPAREIL_B=$(python3 -c "import secrets; print(secrets.token_urlsafe(32))")

echo "1. Création d'un cadeau texte seul"
CREATION=$(appel creer-cadeau '{"expediteur":"Test","texte":"Joyeux Noël !","langue":"fr"}')
echo "$CREATION"
ID=$(echo "$CREATION" | champ id)
CODE=$(echo "$CREATION" | champ code)
JETON=$(echo "$CREATION" | champ jeton)

echo "2. Confirmation"
appel confirmer-cadeau "{\"id\":\"$ID\",\"jeton\":\"$JETON\"}"

echo "3. Ouverture avec un mauvais code (attendu : erreur code, 4 essais restants)"
appel ouvrir-cadeau "{\"id\":\"$ID\",\"code\":\"000000\",\"appareil\":\"$APPAREIL_A\",\"couleur\":\"#3F6B4E\"}"

echo "4. Ouverture avec le bon code sur le téléphone A"
appel ouvrir-cadeau "{\"id\":\"$ID\",\"code\":\"$CODE\",\"appareil\":\"$APPAREIL_A\",\"couleur\":\"#3F6B4E\"}"

echo "5. Le même lien sur le téléphone B (attendu : deja_ouvert)"
appel ouvrir-cadeau "{\"id\":\"$ID\",\"code\":\"$CODE\",\"appareil\":\"$APPAREIL_B\",\"couleur\":\"#D9A441\"}"

for i in 1 2 3 4; do
  echo "6.$i Lecture $i (attendu : 2, 1, 0 lectures restantes, puis epuise)"
  appel lire-cadeau "{\"id\":\"$ID\",\"appareil\":\"$APPAREIL_A\"}"
done

echo "7. Mes cadeaux sur le téléphone A"
appel mes-cadeaux "{\"appareil\":\"$APPAREIL_A\"}"
