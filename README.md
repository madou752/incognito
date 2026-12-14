# Incognito

Forum anonyme conteneurisé : les utilisateurs publient des messages sous un pseudonyme unique, sans compte ni connexion.

## Services

| Service | Rôle | Accès |
|---|---|---|
| `thread` | Affiche les messages | http://localhost |
| `sender` | Écrit les messages | http://localhost:8080 |
| `api` | Création et lecture des messages | Réseau interne uniquement |
| `db` | PostgreSQL 16 | Réseau interne `db` uniquement |

## Démarrage

Documentation complète à venir.

## Après un clone

Activer le hook qui vérifie le format des commits :

```sh
git config core.hooksPath .githooks
```

## Décisions techniques

Voir [docs/DECISIONS.md](docs/DECISIONS.md).
