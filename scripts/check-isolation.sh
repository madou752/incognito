#!/bin/sh
cd "$(dirname "$0")/.." || exit 1

failures=0

pass() {
  echo "[OK]    $1"
}

fail() {
  echo "[ECHEC] $1"
  failures=$((failures + 1))
}

can() {
  description=$1
  shift
  if "$@" >/dev/null 2>&1; then pass "$description"; else fail "$description"; fi
}

cannot() {
  description=$1
  shift
  if "$@" >/dev/null 2>&1; then fail "$description"; else pass "$description"; fi
}

in_service() {
  docker compose exec -T "$@"
}

no_published_port() {
  [ -z "$(docker port "$(docker compose ps -q "$1")")" ]
}

for service in db api thread sender; do
  if [ -z "$(docker compose ps -q --status running "$service")" ]; then
    echo "Le service $service n'est pas lancé : docker compose up -d --build --wait"
    exit 1
  fi
done

db_ip=$(in_service db hostname -i | tr -d '\r')

echo "Accès autorisés"
can "api trouve le nom db" in_service api getent hosts db
can "api joint la base par son adresse IP ($db_ip)" in_service api nc -z -w 3 "$db_ip" 5432
for service in thread sender; do
  can "$service joint l'API" in_service "$service" wget -T 3 -qO- http://api:3000/health
done
can "thread joint Internet (témoin : la machine est connectée)" in_service thread nc -z -w 3 1.1.1.1 443

echo
echo "Accès interdits"
for service in thread sender; do
  cannot "$service ne trouve pas le nom db" in_service "$service" getent hosts db
  cannot "$service ne joint pas la base par son adresse IP ($db_ip)" in_service "$service" nc -z -w 3 "$db_ip" 5432
done
for service in api db; do
  cannot "$service n'a pas accès à Internet" in_service "$service" nc -z -w 3 1.1.1.1 443
  can "$service n'a aucun port publié sur la machine" no_published_port "$service"
done

echo
if [ "$failures" -gt 0 ]; then
  echo "$failures vérification(s) en échec"
  exit 1
fi
echo "Isolation vérifiée"
