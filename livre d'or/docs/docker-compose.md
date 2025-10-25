# Docker Compose

Docker compose est un plugin de Docker (qu'on a déjà installé en suivant à la lettre la documentation d'installation de Docker).

Il sert à faciliter la gestion des configurations des projets multi-conteneurs.

Il permet quelques petits trucs sympa en plus :
- Conserver les données de la BDD même lorsqu'on détruit le conteneur concerné
- Avoir une mise à jour automatique du code après modification, sans éffectuer la moindre commande (comme avant qu'on parle de Docker)

## On va commencer par un petit nettoyage de printemps

```bash
# Supprimer tous les conteneurs
docker rm -f $(docker ps -a -q)

# Supprimer toutes les images locales
docker rmi -f $(docker images -aq)

# Supprimer tous les volumes
docker volume prune -a -f

# Nettoyage supplémentaire (networks, cache, etc.)
docker system prune
```

Ce qu'on a fait ici, c'est un nettoyage de bourrin. J'ai viré tous les conteneurs, les images, etc. de oKanban, de livres d'or et des autres qui seraient potentiellement déjà démarrés sur la machine.

J'aurais pu me contenter de seulement virer tout ce qui concernait le livre d'or qu'on a fait hier, c'est ça dont j'ai besoin. Mais bon, tout ce que je n'utilise pas, autant l'enlever.

## Configuration

Pour utiliser Docker Compose, il faut créer un fichier `docker-compose.yml` (YAML) à la racine de votre projet.

### Fichier `docker-compose.yml`

C'est un fichier de configuration qui indique comment créer et démarrer les différents conteneurs du projet, en les groupant dans un même network... et plus encore.

Ce fichier sera découpé en plusieurs services (un service = un conteneur)

Ici, nous allons avoir :
- l'application
- la base de données.

Exemple de [docker-compose.yml](../docker-compose.yml).

## Les commandes avec docker compose

Toutes les commandes Docker Compose doivent être exécutées dans le terminal depuis le répertoire où se trouve le `docker-compose.yml`.

> **Remarque :**
>
> Dans la suite, on verra de nombreuses commandes commençant par `docker compose`...
>
> Bon à savoir, vous verrez parfois dans vos recherche en ligne/IA, `docker-compose` (avec un tiret au lieu d'un espace). C'est juste les commandes de l'ancienne version de Docker Compose. Il faudra alors bien remplacer le tiret par un espace.

### Création / démarrage

```bash
# Crée les images, networks et conteneurs et démarre les conteneurs
#   => On fera "jamais" ça, on préfèrera les exécuter en tâche de fond.
docker compose up

# Crée les images, networks et conteneurs et démarre les conteneurs en tâche de fond.
#   => C'est généralement cette commande qu'on fera.
docker compose up -d

# On détruit les images déjà existantes, puis on les recrée, le tout en tâche de fond.
docker compose up -d --build
```

### Arrêt

```bash
# Arrête les conteneurs sans les supprimer
docker compose stop
```

### Redémarrage

```bash
# Redémarre les conteneurs inactifs
docker compose start

# Redémarre les conteneurs, qu'ils soient actifs ou inactifs (ça les éteint et les rallume)
docker compose restart

# Redémarre les conteneurs inactifs en tâche de fond
docker compose up -d
```

### Suppression

```bash
# Arrête et supprime les conteneurs et les networks
docker compose down
```

## Faire des tests sur la BDD

Notre base de données n'est pas accessible depuis notre machine. Mais si on veut se connecter en PSQL pour vérifier ce qu'il y a dedans, on peut rentrer dans le container, puis se connecter à Postgres.

Pour faire ça, on utilise la commande `docker exec`.

```bash
docker exec -it livre-d-or-db psql -U livre_d_or -d livre_d_or
```

- `docker exec` : Permet d'exécuter une commande dans un conteneur
- `-it` : Permet d'ouvrir un terminal interactif
- `livre-d-or-db` : Nom du conteneur dans lequel on veut entrer
- `psql` : Commande pour se connecter à Postgres
- `-U livre_d_or` : Utilisateur de la BDD avec lequel on veut se connecter
- `-d livre_d_or` : Base de données à laquelle on veut se connecter

## Les volumes

Les volumes permettent de créer un espace de stockage persistent pour les conteneurs => ça veut dire que les données ne seront pas perdues si on détruit le conteneur et qu'on le recrée.

C'est essentiel pour les conteneurs de Base de Données, sinon on perdrait régulièrement tous nos enregistrement.

> **Remarque :** Mais ce n'est pas un monopole de la BDD, n'importe quel conteneur peut avoir des choses à stocker grâce à un volume.

### Sur Livre d'or

Dans le fichier `docker-compose.yml`, on ajoute un volume pour stocker les données de la BDD.

L'idée, c'est de laisser Docker (le Logiciel installé sur notre machine hôte) gérer le stockage des données dans un endroit de notre machine hôte (pas le conteneur).

On appelle cet endroit un "volume local".

```yaml
services :
  db:
    # ... Moulte configs
    volumes:
      # ... Moultes autres volumes
      - nom-du-projet:/var/lib/postgresql

volumes:
  nom-du-projet:
```

A priori, c'est bon, on n'a plus qu'à tester.

> **ATTENTION :** En choisissant le nom du volume, il vaut mieux utiliser un nom spécifique à notre projet, plutôt qu'un nom générique, afin d'éviter les conflits de nommage avec d'autres projets.

### Sécuriser les données sensibles

Dans le fichier `docker-compose.yml`, on peut aussi utiliser un fichier `.env` pour stocker les données sensibles (comme les mots de passe).

Quand on dit un fichier `.env`, il peut avoir un nom avant le point, mais il doit se terminer par `.env`.

Nous, on va rester simple, on va rester sur un classique `.env`.

```yaml
services:
  db:
    # ...
    env_file:
      - .env
      # - docker-db.env
```

Autre possibilité, si on ne veut pas récupérer la totalité des variables d'environnement, on peut aussi définir les variables sensibles directement dans le `docker-compose.yml`.

```yaml
services:
  db:
    # ...
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}

# Pour que ceci fonctionne, il faut que les variables d'environnement soient
# définies dans un fichier .env.
# Par contre, on est libre de les nommer comme on veut, dés lors que ce qu'on a
# dans ${...} correspond à la variable d'environnement dans le .env.
```

## Les Bind Mounts

On en a déjà utilisé dans notre `docker-compose.yml`.

C'est un lien entre un dossier de l'hôte de Docker (votre PC ou Téléporteur) et un dossier sur le conteneur.

Ça permet notamment de faciliter le développement d'un point de vue pratique.

Sans bind mount, chaque modification du code impliquerait de devoir détruire les conteneurs lancés, les images, puis recréer les images puis les conteneurs pour que chaque modif soit prise en compte afin de pouvoir tester => en gros, faire un `docker-compose up -d --build`.

Grace à un bind mount (s'il est bien configuré), il suffira de modifier votre code comme d'habitude (avant qu'on parle de docker) et d'essayer.

## Conclusion sur Docker

### Les avantages d'utiliser Docker

- Une configuration commune pour toutes les machines devant exécuter le projet : le PC de Sylvain, le PC de Julien, le PC de Bastien, le PC du prof, le serveur de production, le serveur de testing, etc...
  Pas de différence de config, pas de différence de version, bref pas de différence d'environnement : Si ça marche pour l'un, ça marche pour tous.
- Faciliter le déploiement. Vu que tout ce qui concerne la config est uniformisé dans le projet (grace aux Dockerfiles et au docker-compose.yml), il devient très simple de balancer notre projet sur n'importe quel environnement.

### Comment faire fonctionner un projet qui utilise Docker, et Docker Compose, et qui a déjà été configuré par la DevOps (on a crée les Dockerfile et docker-compose.yml) ?

- Installer Docker sur votre PC *(à faire juste une fois quand on vient d'avoir notre nouvelle machine)*
- Installer Git et configuer la clé SSH pour GitHub *(à faire juste une fois quand on vient d'avoir notre nouvelle machine)*
- Cloner le projet
- Remplir les `.env`
- Exécuter la commande `docker compose up -d`
- Et c'est bon ça tourne, on peut bosser dessus ou l'utiliser
