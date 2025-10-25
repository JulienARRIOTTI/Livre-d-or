# Docker

## Installation de Docker

[Documentation officielle](https://docs.docker.com/engine/install/ubuntu/)

### Configuration du référentiel

```bash
# Add Docker's official GPG key:
sudo apt-get update
sudo apt-get install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
```

### Installation pour de vrai

```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

> **Remarques :**
>
> Le service Docker démarre automatiquement après l'installation. Pour vérifier son exécution, utilisez :
> ```bash
> sudo systemctl status docker
> ```
> SI JAMAIS... Certains systèmes peuvent avoir ce comportement désactivé et nécessiteront un démarrage manuel :
> ```bash
> sudo systemctl start docker
> ```

### Relou de devoir faire sudo à chaque fois

Il existe un moyen d'éviter de devoir faire des `sudo` pour toutes nos commandes Docker. Voir [ce lien](https://docs.docker.com/engine/install/linux-postinstall/).

Créer le groupe docker.

```bash
sudo groupadd docker
```

Ajoutez votre utilisateur au dockergroupe.

```bash
# Laissez $USER tel quel, NE LE MODIFIEZ PAS, il sera remplacé par votre nom d'utilisateur actuel automatiquement
sudo usermod -aG docker $USER
```

Vous pouvez également exécuter la commande suivante pour activer les modifications apportées aux groupes :

```bash
newgrp docker
```

> **Remarque :**
>
>Il se peut que sur un Linux en VM, il faille redémarrer la machine pour que les modifications soient prises en compte.

## Commandes de base

### Créer un conteneur

La commande `docker run <nom-de-l-image>` crée un conteneur à partir d'une image. Si l'image n'est pas présente en local, Docker la télécharge depuis Dockerhub au passage.

```bash
# Ici, à partir de l'image hello-world
docker run hello-world

# Ici, à partir de l'image httpd
docker run httpd
```

On se rend compte avec l'image httpd que le terminal attend, il est bloqué... *(ce n'était pas le cas avec hello-world)*

Rien de plus normal, c'est comme ça que se comportent quasiment tous les conteneurs... C'est hello-world qui est une exception.

Du coup, on préfère lancer le conteneur en tache de fond :

````bash
docker run -d httpd
````

L'option `-d` signifie "détaché" (detached en anglais), autrement dit, on lance le container en tâche de fond.

> **Remarque :**
>
> La plupart des Containers Docker vont plutot fonctionner comme ça, en bloquant le terminal. Du coup, on va quasiment tout le temps créer nos conteneurs avec le `-d`.
>
> Le container hello-world est un cas particulier, il se lance, affiche un message et se ferme : en faite, il fait ça parce que concrètement il sert à rien à part vérifier que Docker fonctionne, il n'attend rien...

Maintenant, le nom aléatoire sur les conteneurs, c'est pas ouf, parce qu'on peut pas le savoir à l'avance : du coup galère pour automatiser...

```bash
docker run -d --name apache httpd
```

Dans la pratique, on donnera quasi toujours un nom à nos conteneurs.

Et enfin, vu qu'on est sur un conteneur avec un apache, ça veut dire qu'il va falloir trouver un moyen d'accéder à ce conteneur via mon URL (Apache sert à traiter des requetes HTTP, il faut donc pouvoir lui en faire).

```bash
docker run -d -p 8000:80 --name apache httpd

# Cela permet d’accéder au service Apache via localhost:8000.

# Le port 80 est le port par défaut pour les serveurs web HTTP, on ne choisit pas nous même.
# Le port 8000 est un port libre que j'ai choisi, on peut mettre ce qu'on veut tant que le port est libre
# c-a-d pas utilisé par un autre logiciel.
```

Il va régulièrement falloir attribuer des ports aux conteneurs pour pouvoir les cibler.

Exemple, si on a un conteneur pour le front, et un pour le back, il va falloir pouvoir appeler les 2 de façon distinctes. En prod, on a des noms de domaine, en dev, on a un localhost où on précise un port. On aurait par exemple :

- Front : localhost:3000
- Back : localhost:8000

### Voir les conteneurs existants

```bash
# Affiche les conteneurs actifs
docker ps

# Affiche tous les conteneurs, qu'ils soient actifs ou non
docker ps -a
```

### Arrêter un conteneur

Quand on a lancé un conteneur en tache de fond, on n'a pas l'option du `Ctrl + C` pour l'arrêter.

On va devoir utiliser une commande dédiée.

```bash
# Grâce à l'id du conteneur : remplacer <id-du-conteneur> par l'id réel.
# L'id n'a pas besoin d'être complet, tant qu'on a le début et
# que ce début ne correspond qu'à un seul conteneur.
docker stop <id-du-conteneur>

# Grâce au nom du conteneur : remplacer <nom-du-conteneur> par le nom réel.
# C'est généralement cette option qu'on va utiliser.
docker stop <nom-du-conteneur>
```

### Relancer un conteneur arrêté

```bash
# Grâce à l'id du conteneur : remplacer <id-du-conteneur> par l'id réel.
docker start <id-du-conteneur>

# Grâce au nom du conteneur : remplacer <nom-du-conteneur> par le nom réel.
docker start <nom-du-conteneur>
```

### Supprimer complètement un container

```bash
# Grâce à l'id du conteneur : remplacer <id-du-conteneur> par l'id réel.
docker rm <id-du-conteneur>    # A condition que le conteneur soit arrêté
docker rm -f <id-du-conteneur> # Force la suppression même si il est actif

# Grâce au nom du conteneur : remplacer <nom-du-conteneur> par le nom réel.
docker rm <nom-du-conteneur>
docker rm -f <nom-du-conteneur>

# L'argument -f (force) est utile si on veut supprimer un conteneur, même s'il est actif.

# On peut aussi supprimer plusieurs conteneurs en une seule commande :
docker rm -f <nom-ou-id-du-conteneur-1> <nom-ou-id-du-conteneur-2> <nom-ou-id-du-conteneur-3>
```

#### En mode bourrin

On va fermer tous les conteneurs, et d'autres trucs aussi qu'on n'a pas encore vu, s'il y en a.

```bash
docker system prune
docker system prune -f # Pour ne pas demander de confirmation
```

Cette commande ne supprime pas les conteneurs actifs.

> **Remarque :** La commande `docker system prune` est très puissante, elle supprime :
> - Tous les conteneurs ARRÊTÉS
> - Tous les volumes NON UTILISÉS

### Voir les images téléchargées / installées

```bash
docker images

# ATTENTION : Le mot "images" est au PLURIEL !
```

C'est un petit peu le `docker ps` des images.

### Supprimer une image

```bash
# Grâce à l'id de l'image
docker image rm <id-de-l-image>

# Grâce au nom de l'image
docker image rm <nom-de-l-image>

# ATTENTION : Le mot "image" est au SINGULIER !
```

> **Attention :** Pour supprimer une image, il ne doit pas exister de conteneur qui en dépende. Si il y en a, on doit déjà supprimer ces conteneurs.
>
> Ensuite, on peut soit faire `docker rm` pour supprimer les images une par une, soit utiliser la commande `docker system prune -a` pour tout supprimer d'un coup.

#### En mode bourrin

```bash
docker system prune -a
docker system prune -af # Pour ne pas demander de confirmation
```

> **Attention :** en faisant ça, on ne supprime pas que les images, mais aussi tous les conteneurs arrêtés, et tous les volumes non utilisés.

## Création d'une image Docker

### Créer un Dockerfile

Pour créer une image Docker, il faut un fichier `Dockerfile`.

Pour tester, on a créé un mini projet avec un serveur Express (https://github.com/O-clock-Dundee-Raginwald/SB08-intro-docker).
Le but, c'est simplement d'avoir un projet le plus simple possible où on a juste besoin de Node.js.

Dedans on y a mis un Dockerfile :

```Dockerfile
# Le fichier Dockerfile est un fichier texte qui contient une liste d'instructions pour créer une image Docker.
# C'est la config de l'image Docker qu'on va vouloir utiliser pour notre application.

# On part d'une image de base qui existe déjà sur le Docker Hub et qui a déjà Node.js installé
FROM node:lts

# On défini un répertoire de travail dans le conteneur.
# C'est là dedans qu'on viendra copier le code de notre projet qui sera concrètement édité
# depuis on ne sait où sur on ne sait quelle machine.
WORKDIR /app

# On copie tous les fichiers de notre projet dans le dossier du conteneur qui va bien (celui défini avec WORKDIR).
# Le premier argument de COPY est le chemin du dossier à copier (celui qui contient ce qu'on veut copier) de la machine hôte vers l'image => l'ensemble du projet.
# Le deuxième argument est le chemin du dossier de destination dans le conteneur => le dossier de travail défini avec WORKDIR.
# REMARQUE : il ne faut pas mettre le dossier node_modules dans le conteneur, car il est généré par npm install. On peut
# donc l'ignorer en créant un fichier .dockerignore à la racine du projet et en y ajoutant node_modules.
COPY . .

# On a des dépendances dans notre projet, il faut les installer.
RUN npm install

# On expose le port 3000 du conteneur (celui sur lequel tourne notre application)
EXPOSE 3000

# On lance l'application avec la commande npm run dev (ou npm start en production)
CMD ["npm", "run", "dev"]
```

### Créer une image à partir du Dockerfile

```bash
# On crée une image qu'on a choisi d'appeller demo-image
docker build . -t demo-image
```

- `docker build` : commande pour créer une image Docker à partir d'un Dockerfile.
- `.` : chemin du contexte de build, ici le dossier courant (celui où se trouve le Dockerfile).
    - Si on ne précide pas de nom de fichier, Docker cherche un fichier nommé `Dockerfile` dans le contexte de build.
    - Si on a donné un nom différent au Dockerfile, il faudra le préciser dans la commande avec l'option `-f` *(voir suite du cours)*.
- `-t demo-image` : option pour taguer (nommer) l'image créée, ici on l'appelle `demo-image`.

> **Remarque :** Si dans notre terminal, on n'est pas placé dans le dossier où se trouve le Dockerfile, il faut remplacer le `.` par le chemin vers ce dossier.

Pour vérifier que l'image a bien été créée :

```bash
docker images
```

### Créer un conteneur à partir notre nouvelle image

```bash
docker run -d -p 3000:3000 --name demo demo-image
```

Et voilà, on peut se rendre sur http://localhost:3000 et voir notre projet.

## Docker sur Livre d'or

## On crée une image Docker pour le code (avec Node)

- On crée le `Dockerfile` à la racine du projet
    - On peut aussi faire un `.dockerignore` pour éviter de copier les `node_modules`
- On crée l'image qui correspond : `docker build . -t livre-d-or`
- On crée et démarre le conteneur : `docker run -d -p 8000:3000 --name livre-d-or livre-d-or`
- On teste en allant sur http://localhost:8000 => Aïe, ça marche pas quand on essaye de valider le formulaire...
- On regarde pourquoi ça marche pas : `docker logs livre-d-or` => Ah... problème de BDD... Normal, on ne l'a pas configuré.

## On crée une image Docker pour la BDD (avec PostgreSQL)

- On crée le `Dockerfile.database` à la racine du projet
- On crée l'image qui correspond : `docker build . -f Dockerfile.database -t livre-d-or-db`
- On démarre le conteneur : `docker run -d -p 5433:5432 --name livre-d-or-db livre-d-or-db`
- On teste que la BDD se soit bien créée correctement :
    ```bash
    # On se connecte au conteneur pour y accéder depuis le terminal
    docker exec -it livre-d-or-db bash

    # Si pas de problème, c'est que l'utilisateur renseigné dans le Dockerfile.database est bien créé.
    psql -U livre_d_or

    # Si dans la liste on voit bien la DB mentionnée dans Dockerfile.database, c'est que la DB est bien créée.
    \l

    # Si on voit bien les tables mentionnées dans le fichier SQL utilisé
    # dans le Dockerfile.database, c'est que la création des tables a bien fonctionné.
    \dt

    # On peut quitte le mode SQL
    exit

    # On peut quitter le conteneur
    exit
    ```

### Et c'est pas fini...

Quand on reteste notre application (le formulaire), ça marche toujours pas...

C'est normal, il va falloir faire communiquer les 2 conteneurs ensemble grace aux networks de Docker.

## Les networks de Docker

Les réseaux (networks) Docker permettent de faire communiquer entre eux, plusieurs conteneurs se trouvant dans le même réseau.

Nous on en a besoin, parce que c'est le code de notre application (et donc le conteneur associé) qui doit pouvoir parler à la BDD. Il va donc falloir créer un réseau et y attacher nos deux conteneurs.

### On crée le network

```bash
docker network create livre-d-or-network
```

Pour voir les Networks existant, on peux faire :

```bash
docker network ls
```

Maintenant qu'on a un network, il faut trouver un moyen de dire que tel et tel conteneur sont dans ce network...

### On recrée les 2 conteneurs de notre Livre d'or (code et BDD), en précisant le network

On commence par détruire les conteneurs existants qu'on souhaite recréer dans le network.

```bash
docker rm -f livre-d-or livre-d-or-db
```

Puis on peut les recréer en précisant le network.

```bash
# On recrée le conteneur de la BDD en premier : d'abord celui ci, car l'autre en aura besoin.
# Au passage, on n'est plus embêté par le conflit de port maintenant qu'on est dans le network, car on ne veut pas y accéder depuis l'extérieur, c'est uniquement le conteneur du code qui doit y accéder. Vu qu'il est déjà dans le même réseau, pas besoin de passerelle.
docker run -d --network livre-d-or-network --name livre-d-or-db livre-d-or-db

# On recrée le conteneur du code.
docker run -d --network livre-d-or-network -p 8000:3000 --name livre-d-or livre-d-or
```

Là, les deux conteneurs sont dans le même réseau, ils devraient pouvoir communiquer, pourtant on a encore des erreurs quand on essaie d'accéder à une page utilisant la base de données.

Normal, il faut changer l'host, l'user, le password, le nom de la DB dans le `.env` :

Actuellement, on a un truc du genre :

```bash
DB_URL=postgres://guestbook:guestbook@localhost:5432/guestbook
```

Il faut remplacer par :

```bash
DB_URL=postgres://livre_d_or:admin@livre-d-or-db:5432/livre_d_or

# On modifie les 4 partie suivantes :
# - user : guestbook => livre_d_or
# - password : guestbook => admin
# - host : localhost => livre-d-or-db (le nom du conteneur de la BDD)
# - nom de la DB : guestbook => livre_d_or
```

Maintenant qu'on a corrigé le point `.env`, il faut recréer l'image et le conteneur du code, car l'image actuelle a été créée avec l'ancien `.env`.

Or, une image Docker est immuable, on ne peut pas la modifier une fois créée.

```bash
# On détruit le conteneur du code
docker rm -f livre-d-or

# On détruit l'image pour la recréer
docker image rm livre-d-or

# On recrée l'image
docker build . -t livre-d-or

# On recrée le conteneur du code
docker run -d --network livre-d-or-network -p 8000:3000 --name livre-d-or livre-d-or
```

## En résumé

Si on part du principe que tout le code est bon, c'est quoi la marche à suivre :

- Créer les `Dockerfile`
- Les `build` pour créer les images
- Créer le `network` pour faire communiquer les futurs conteneurs
- Créer les conteneurs, dans le bon ordre, en précisant le network
- Puis c'est tout, on peut tester.

Si notre code contient des erreurs, alors là, il faudra régulièrement :

- Détruire les conteneurs et images
- Corriger le code
- Recréer les images
- Recréer les conteneurs dans le bon ordre avec le bon `network`

> **Spoiler :** Devoir faire tout ce mic mac à chaque modif du code, c'est relou. C'est pour ça qu'on utilise des outils comme Docker Compose pour automatiser tout ça => le cours de demain...
>
> L'idée, c'est de configurer le Docker Compose pour :
> - Gérer l'ensemble des conteneurs utiles en une seule commande.
> - Gérer le refresh automatique du code dans le conteneur quand on modifie le code sur la machine hôte.
