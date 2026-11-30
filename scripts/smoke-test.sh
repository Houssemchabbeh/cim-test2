#!/usr/bin/env bash
# Smoke test CRUD : lance le serveur d'abord (npm run start:dev), puis : bash scripts/smoke-test.sh
B=${BASE_URL:-http://localhost:3000}
fail=0

# check <description> <code attendu> <méthode> <chemin> [json]
check() {
  local desc=$1 expected=$2 method=$3 path=$4 body=$5
  local out code
  if [ -n "$body" ]; then
    out=$(curl -s -w '\n%{http_code}' -X "$method" -H 'Content-Type: application/json' -d "$body" "$B$path")
  else
    out=$(curl -s -w '\n%{http_code}' -X "$method" "$B$path")
  fi
  code=${out##*$'\n'}
  LAST=${out%$'\n'*}
  if [ "$code" = "$expected" ]; then echo "OK    $desc ($code)"; else echo "FAIL  $desc (attendu $expected, reçu $code) $LAST"; fail=1; fi
}
id() { echo "$LAST" | sed -E 's/^\{"id":([0-9]+).*/\1/'; }

S=$RANDOM  # suffixe pour pouvoir relancer le test sur une base non vide

check "créer étudiant 1" 201 POST /etudiants "{\"nom\":\"Ben Ali\",\"prenom\":\"Houssem\",\"email\":\"h$S@x.com\"}"; E1=$(id)
check "créer étudiant 2" 201 POST /etudiants "{\"nom\":\"Trabelsi\",\"prenom\":\"Sara\",\"email\":\"s$S@x.com\"}"; E2=$(id)
check "email dupliqué" 409 POST /etudiants "{\"nom\":\"A\",\"prenom\":\"B\",\"email\":\"h$S@x.com\"}"
check "body invalide" 400 POST /etudiants '{"nom":"A","email":"nope","x":1}'
check "créer cours 1" 201 POST /cours "{\"code\":\"INF1-$S\",\"titre\":\"NestJS\",\"credits\":4}"; C1=$(id)
check "créer cours 2" 201 POST /cours "{\"code\":\"INF2-$S\",\"titre\":\"TypeORM\"}"; C2=$(id)
check "inscrire E1 -> C1" 201 POST /cours-etudiant "{\"etudiantId\":$E1,\"coursId\":$C1}"; I1=$(id)
check "inscrire E1 -> C2" 201 POST /cours-etudiant "{\"etudiantId\":$E1,\"coursId\":$C2,\"note\":14}"
check "inscrire E2 -> C1" 201 POST /cours-etudiant "{\"etudiantId\":$E2,\"coursId\":$C1}"; I3=$(id)
check "inscription dupliquée" 409 POST /cours-etudiant "{\"etudiantId\":$E1,\"coursId\":$C1}"
check "étudiant inconnu" 404 POST /cours-etudiant "{\"etudiantId\":999999,\"coursId\":$C1}"
check "modifier la note" 200 PATCH /cours-etudiant/$I1 '{"note":17.5}'
check "lister inscriptions" 200 GET /cours-etudiant
check "étudiant + ses cours" 200 GET /etudiants/$E1
check "cours + ses étudiants" 200 GET /cours/$C1
check "modifier étudiant" 200 PATCH /etudiants/$E2 '{"prenom":"Sarra"}'
check "modifier cours" 200 PATCH /cours/$C2 '{"credits":5}'
check "id inexistant" 404 GET /etudiants/999999
check "id non numérique" 400 GET /cours/abc
check "supprimer inscription" 204 DELETE /cours-etudiant/$I3
check "supprimer étudiant 1 (cascade)" 204 DELETE /etudiants/$E1
check "supprimer étudiant 2" 204 DELETE /etudiants/$E2
check "supprimer cours 1" 204 DELETE /cours/$C1
check "supprimer cours 2" 204 DELETE /cours/$C2
check "supprimer à nouveau -> 404" 404 DELETE /etudiants/$E2

[ $fail = 0 ] && echo "TOUS LES TESTS PASSENT" || echo "ÉCHECS DÉTECTÉS"
exit $fail
