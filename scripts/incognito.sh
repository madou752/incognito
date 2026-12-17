#!/bin/sh
# Ligne ci-dessus : le fichier est exécuté par le shell « sh »

cd "$(dirname "$0")/.." || exit 1                                # Se place à la racine du projet, peu importe d'où on lance le script

PROD="-f compose.yml -f compose.prod.yml"                        # Fichiers du mode prod : le second modifie le premier

check_docker() {                                                 # Fonction : vérifie que Docker est prêt
  docker info >/dev/null 2>&1 && return                          # Docker répond : on sort de la fonction, tout va bien
  echo "Docker ne répond pas. Lance Docker Desktop, puis recommence." # Sinon, on explique le problème
  exit 1                                                         # Et on arrête le script avec un code d'erreur
}                                                                # Fin de la fonction

create_env() {                                                   # Fonction : crée le fichier des mots de passe s'il manque
  [ -f .env ] && return                                          # Le fichier .env existe déjà : on n'y touche pas
  cp .env.example .env                                           # Sinon, on copie le modèle versionné dans Git
  echo "Fichier .env créé à partir de .env.example"              # Et on prévient l'utilisateur
}                                                                # Fin de la fonction

show_urls() {                                                    # Fonction : affiche les adresses du projet
  echo "Lire les messages   : http://localhost"                  # Thread, publié sur le port 80
  echo "Écrire un message   : http://localhost:8080"             # Sender, publié sur le port 8080
}                                                                # Fin de la fonction

case "$1" in                                                     # Regarde le premier mot tapé après « incognito »
  start)                                                         # incognito start : lance le projet en mode développement
    check_docker                                                 # Vérifie que Docker tourne
    create_env                                                   # Crée .env si besoin
    docker compose up -d --build --wait || exit 1                # Construit les images (--build), lance en arrière-plan (-d), attend que tout soit prêt (--wait)
    show_urls                                                    # Affiche les adresses à ouvrir
    ;;                                                           # Fin du cas « start »
  prod)                                                          # incognito prod : lance le projet en mode production
    check_docker                                                 # Vérifie que Docker tourne
    create_env                                                   # Crée .env si besoin
    docker compose $PROD up -d --build --wait || exit 1          # Même commande, avec Nginx à la place du serveur de développement
    show_urls                                                    # Affiche les adresses à ouvrir
    ;;                                                           # Fin du cas « prod »
  stop)                                                          # incognito stop : arrête le projet
    docker compose down                                          # Supprime les conteneurs et les réseaux, mais garde les messages (volume db-data)
    ;;                                                           # Fin du cas « stop »
  status)                                                        # incognito status : montre l'état des services
    docker compose ps                                            # Liste les conteneurs, leur santé et leurs ports
    ;;                                                           # Fin du cas « status »
  logs)                                                          # incognito logs : montre ce que disent les services
    docker compose logs -f --tail 50                             # Affiche les 50 dernières lignes puis la suite en direct (Ctrl+C pour quitter)
    ;;                                                           # Fin du cas « logs »
  check)                                                         # incognito check : prouve l'isolation des réseaux
    ./scripts/check-isolation.sh                                 # Lance les 13 contrôles d'isolation
    ;;                                                           # Fin du cas « check »
  *)                                                             # Tout autre mot, ou aucun mot : affiche l'aide
    echo "Utilisation : incognito <commande>"                    # Rappelle comment utiliser le script
    echo "  start   lance le projet en développement"            # Aide de « start »
    echo "  prod    lance le projet en production"               # Aide de « prod »
    echo "  stop    arrête le projet et garde les messages"      # Aide de « stop »
    echo "  status  montre l'état des services"                  # Aide de « status »
    echo "  logs    montre les journaux en direct"               # Aide de « logs »
    echo "  check   vérifie l'isolation des réseaux"             # Aide de « check »
    exit 1                                                       # Code d'erreur : aucune commande valable n'a été donnée
    ;;                                                           # Fin du cas par défaut
esac                                                             # Fin du choix de la commande
