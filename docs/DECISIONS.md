# Journal des décisions

## 1. Stack technique
- Contexte : trois services à développer (API, affichage, écriture) et une base de données.
- Décision : API en NestJS + TypeScript strict avec TypeORM, base PostgreSQL 16, fronts Thread et Sender en React + Vite + TypeScript.
- Alternatives écartées : Express seul (pas de structure modulaire ni de validation intégrée), MySQL (aucun avantage ici), un seul front pour lire et écrire (le sujet impose deux services distincts).
- Pourquoi : NestJS impose une architecture claire (modules, injection de dépendances, validation par DTO). Vite offre un serveur de dev rapide avec un proxy intégré. Une seule langue, TypeScript, sur tous les services.

## 2. Commitizen et hook commit-msg
- Contexte : le sujet impose les Conventional Commits, Commitizen et un CHANGELOG généré automatiquement.
- Décision : configuration dans `.cz.toml` (`major_version_zero = true`, tags `vX.Y.Z`). Le hook `.githooks/commit-msg` lance `cz check` sur chaque message. Le hook est activé par `git config core.hooksPath .githooks`.
- Alternatives écartées : husky + commitlint (ajoute une dépendance Node à la racine pour un projet multi-services), aucune vérification (risque de messages non conformes).
- Pourquoi : un message invalide est refusé avant même la création du commit. Le dossier `.githooks` est versionné, donc tout le monde partage le même hook. `cz bump` calcule la version à partir des commits et met à jour `CHANGELOG.md`.

## 3. Découpage en trois réseaux
- Contexte : l'API doit être isolée d'Internet et la base ne doit être joignable que par l'API.
- Décision : réseau `public` (thread, sender), réseau `back` (thread, sender, api), réseau `db` (api, db).
- Alternatives écartées : un seul réseau par défaut (tous les conteneurs se voient, Thread pourrait joindre la base directement).
- Pourquoi : Docker n'ouvre la résolution DNS et le routage qu'entre conteneurs d'un même réseau. Thread et Sender ne sont pas dans `db` : le nom `db` ne résout même pas chez eux.

## 4. `internal: true` sur `back` et `db`
- Contexte : l'API ne doit pas sortir sur Internet.
- Décision : `back` et `db` sont déclarés `internal: true`. Seul `public` est un bridge normal.
- Alternatives écartées : règles de pare-feu manuelles (non portables, hors de Compose).
- Pourquoi : un réseau interne n'a pas de passerelle vers l'extérieur. L'API, branchée uniquement sur `back` et `db`, n'a donc aucune route vers Internet. Ses ports ne peuvent pas non plus être publiés sur l'hôte. Thread et Sender gardent `public` pour publier leurs ports 80 et 8080.

## 5. Volume nommé pour la base
- Contexte : les données PostgreSQL doivent survivre à la suppression du conteneur.
- Décision : volume nommé `db-data` monté sur `/var/lib/postgresql/data`.
- Alternatives écartées : bind mount vers un dossier de l'hôte (problèmes de permissions et de performance sous Windows, données mêlées au code source).
- Pourquoi : le volume est géré par Docker, indépendant du système de fichiers de l'hôte. Il est conservé par `docker compose down` et supprimé seulement avec `down -v`.

## 6. Secrets dans `.env`
- Contexte : la base a besoin d'un utilisateur, d'un mot de passe et d'un nom de base.
- Décision : les valeurs sont dans `.env`, non versionné (ignoré par `.gitignore`). `.env.example` est versionné avec des valeurs factices. `compose.yml` lit les valeurs par interpolation `${POSTGRES_PASSWORD}`.
- Alternatives écartées : mot de passe écrit en dur dans `compose.yml` (il finirait sur GitHub), Docker secrets (prévus pour Swarm, plus lourds pour un environnement de dev).
- Pourquoi : aucun secret dans l'historique Git. Un nouveau développeur copie `.env.example` en `.env` et choisit ses propres valeurs.

## 7. Healthcheck de la base
- Contexte : un conteneur « démarré » ne veut pas dire que PostgreSQL accepte déjà des connexions.
- Décision : healthcheck `pg_isready -U $POSTGRES_USER -d $POSTGRES_DB` toutes les 5 s. L'API attendra `condition: service_healthy`.
- Alternatives écartées : `depends_on` simple (attend seulement le démarrage du conteneur), boucle de retry dans le code de l'API.
- Pourquoi : `pg_isready` est fourni par l'image officielle et teste vraiment le serveur. Le `$$` dans `compose.yml` empêche Compose d'interpréter la variable : c'est le shell du conteneur qui la lit.
