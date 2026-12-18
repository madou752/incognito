# Incognito

Forum anonyme conteneurisé : les utilisateurs publient des messages sous un pseudonyme unique, sans compte ni connexion.

## Services

| Service | Rôle | Accès |
|---|---|---|
| `thread` | Affiche les messages | http://localhost |
| `sender` | Écrit les messages | http://localhost:8080 |
| `api` | Création et lecture des messages | Réseau interne uniquement |
| `db` | PostgreSQL 16 | Réseau interne `db` uniquement |

## Architecture

```mermaid
flowchart LR
    browser([Navigateur]) -- "localhost:80" --> thread[Thread<br/>React]
    browser -- "localhost:8080" --> sender[Sender<br/>React]
    thread -- "/api, réseau back" --> api[API<br/>Express]
    sender -- "/api, réseau back" --> api
    api -- "réseau db" --> db[(PostgreSQL)]
    db --- volume[(Volume db-data)]
```

| Réseau | Services | Rôle |
|---|---|---|
| `public` | thread, sender | Publie les ports 80 et 8080 sur la machine |
| `back` (interne) | thread, sender, api | Les fronts joignent l'API, sans accès à Internet |
| `db` (interne) | api, db | Seule l'API joint la base |

Le navigateur appelle `/api` sur le front, qui relaie vers l'API. L'API et la base n'ont aucun port publié et pas d'accès à Internet. Les messages sont gardés dans le volume `db-data`.

## Après un clone

Prérequis : Docker Desktop lancé et Git. Les commandes se tapent dans PowerShell, à la racine du projet.

```powershell
copy .env.example .env
git config core.hooksPath .githooks
```

La première commande crée le fichier des mots de passe. La seconde active le hook qui vérifie le format des commits.

## Lancer et arrêter

```powershell
docker compose up -d --build --wait      # lance tout
docker compose ps                        # état des services
docker compose logs -f                   # journaux (Ctrl+C pour quitter)
docker compose down                      # arrête, garde les messages
```

Attention : `docker compose down -v` supprime définitivement tous les messages.

## Développement et production

```powershell
docker compose up --watch                # recharge aussi le code de l'API
docker compose -f compose.yml -f compose.prod.yml up -d --build --wait   # mode production
```

En développement, le code de `thread` et `sender` se recharge tout seul. Celui de `api` se recharge seulement avec `--watch`.

## Script de lancement

Le script regroupe ces commandes. Sous Windows, il utilise Git Bash.

```powershell
.\incognito start     # développement
.\incognito prod      # production
.\incognito stop      # arrête, garde les messages
.\incognito status    # état des services
.\incognito logs      # journaux en direct
.\incognito check     # vérifie l'isolation des réseaux
```

Sous Linux, macOS ou Git Bash : `./scripts/incognito.sh start`.

## Vérifier l'isolation

```powershell
docker compose exec thread wget -qO- http://api:3000/health     # marche : {"status":"ok"}
docker compose exec thread getent hosts db                      # rien : thread ne trouve pas la base
docker compose exec api wget -T 3 -qO- http://1.1.1.1           # échoue : l'API n'a pas Internet
curl.exe http://localhost:3000/health                           # échoue : l'API n'est pas publiée
docker network ls                                               # les réseaux public, back et db
docker volume ls                                                # le volume db-data
```

## Lire la base de données

Avec l'utilisateur et la base définis dans `.env` (`incognito` par défaut) :

```powershell
docker compose exec db psql -U incognito -d incognito
```

Puis, dans `psql` :

```sql
SELECT * FROM messages;
\q
```
