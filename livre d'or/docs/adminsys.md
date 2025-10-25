# AdminSys

## Démarrer la VM Fake Serveur de production

- Aller sur Kourou : https://kourou.oclock.io/ressources/vm-cloud/
- Bouton "Créer la VM" puis attendre son démarrage
    - Attention, il faut utiliser Kourou dans la machine où vous allez utiliser votre terminal : idéalement votre Téléporteur.
- Une fois que c'est démarré, copier la commande SSH : **attention de bien copier le texte du lien, pas le lien**
- Coller la commande dans votre terminal :
    - Va vous demander `Are you sure you want to continue connecting (yes/no/[fingerprint])?` => répondre `yes`
    - A la fin de la manip, votre invite de commande doit ressembler à ça : `student@pseudo-serveur:~$`. Ça veut dire que toute commande que vous taperez sera exécutée sur la VM distante (le fake serveur de prod), pas sur votre machine locale (hôte).

> Si vous avez un message du genre **"WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!"**, il faut :
> - Trouver le fichier **mentionné dans le message d'erreur** (généralement `~/.ssh/known_hosts`)
> - Ouvrir ce fichier avec un éditeur de texte (ex: VSCode ou nano ou autre)
> - Supprimer la ou les lignes correspondant à votre serveur (là où votre nom de machine apparait) et enregistrer
> - Refaire la commande de connexion SSH
>
> Cette erreur arrivera seulement si vous aviez déjà utilisé Kourou pour créer une VM auparavant, que vous l'avez supprimée, puis recréée.

Pour quitter le serveur et revenir dans votre machine hôte, il faut effectuer la commande `exit`.
Pour vous reconnecter plus tard, il suffira de refaire la commande SSH copiée depuis Kourou.

## Mise à jour des paquets

Exécutez les commandes suivantes pour mettre à jour les paquets de votre système. Cela garantit que vous avez les dernières versions des logiciels et les correctifs de sécurité :

```bash
sudo apt update
sudo apt upgrade
```

> Si on nous demande un mot de passe admin, c'est `par dessus les nuages`.
> Si vous ne le voyez pas s'afficher quand vous le tapez **C'EST NORMAL**, c'est une mesure de sécurité de ne jamais afficher les caractères du mot de passe dans le terminal.
>
> Ça vaut pour maintenant, mais aussi pour les autres commandes `sudo` que vous allez exécuter.

> Si on vous propose un choix `Y/n` durant ces commandes, faites `Y` pour accepter.

Après le `upgrade`, ça va nous ouvrir une fenetre avec des cases à cocher `Which services should be restarted?`. Cochez les toutes avec les `flèches du clavier` et `espace`, puis une fois que tout est coché, faites `Entrée`.

## Installation de l'environnement de production

### Installation de Node.js

**NVM (Node Version Manager)** permet de gérer plusieurs versions de Node.js. C'est un outil très pratique pour installer et gérer les versions de Node.js.

```bash
# Téléchargement et installation de NVM
curl https://raw.githubusercontent.com/creationix/nvm/master/install.sh | bash

# Active les modifications induites par l'installation de NVM sans avoir besoin de redémarrer le terminal
source ~/.bashrc

# Vérification de l'installation de NVM
nvm --version
```

Pour installer la version LTS (Long Term Support) de `Node.js `et `NPM`, utilisez les commandes suivantes :

```bash
# Installer la version LTS de Node.js
nvm install --lts

# Vérifier les versions installées de Node.js et NPM
# (quand on installe Node.js, NPM est installé automatiquement avec)
node -v
npm -v
```

### Installation de PostgreSQL

```bash
sudo apt install postgresql
```

Si ça demande une confirmation, faites `Y`.

### Créer la BDD pour l'application Livre d'Or

```bash
sudo -i -u postgres psql
```

Puis les commandes SQL suivantes :

```sql
CREATE USER guestbook WITH PASSWORD 'guestbook';
-- On peut vérifier que c'est bien créé avec la commande : \du

CREATE DATABASE guestbook OWNER 'guestbook';
-- On peut vérifier que c'est bien créé avec la commande : \l
```

On peut requitter le `psql` : `\q`

### Installation de Git

On vérifie que git est déjà installé :

```bash
git --version
```

A priori c'est le cas.

> **Remarque :** Si ce n'était pas le cas, il faudrait se réferer à la doc pour l'installer : `sudo apt install git`.

### Configuration de Git

On doit configurer la clé SSH.

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
```

- On n'oublie pas de remplacer l'email par **celui de votre compte GitHub**.
- A chaque proposition faite dans cette commande, on appuie sur `Entrée` pour valider.

La commande précédente à générer une clé SSH. On peut afficher la clé publique avec la commande suivante :

```bash
cat ~/.ssh/id_ed25519.pub
```

On copie la clé SSH générée pour aller la coller dans GitHub *(en prenant l'email également)* :

- Aller sur GitHub
- Aller dans les `Settings` de votre compte
- Aller dans `SSH and GPG keys`
- Cliquer sur `New SSH key`
- Coller la clé SSH générée dans le champ `Key` et choisir un titre reconnaissable pour la clé
- Cliquer sur `Add SSH key`

On peut ensuite vérifier que ça a fonctionné : `ssh -T git@github.com`. Si la commande demande confirmation, répondre `yes`.
Si vous voyez une phrase du genre *"Hi Username! You've successfully authenticated, but GitHub does not provide shell access."*, c'est que ça a fonctionné.

### On va déployer (mettre en prod) le Livre d'Or

- On clone le dépôt du Livre d'Or : `git clone <url_du_repo>`.
- On entre dans le dossier du projet : `cd <nom_du_dossier>`.
- On installe les dépendances : `npm install --omit=dev` => `--omit=dev` pour ne pas installer les dépendances de développement.
- On configure le fichier `.env` avec les informations de connexion à la BDD.
    - On copie colle le fichier `.env.example` : `cp .env.example .env`.
    - On édite le fichier `.env` : `nano .env`.
    - On modifie les informations de connexion à la BDD :
        - DB_URL=postgres://guestbook:guestbook@localhost:5432/guestbook
        - NODE_ENV="production"
    - On enregistre les modifications : `Ctrl + X` puis `Y` puis `Entrée`.
        - On peut vérifier que l'enregistrement a bien été fait avec `cat .env`.
- On lance le script des création des tables en BDD : `npm run db:create`.
    - On peut aller vérifier direct en BDD en allant dans `psql` : `sudo -i -u postgres psql guestbook` puis `\dt` pour voir les tables. On requitte le `psql` : `\q`.
- On démarre le serveur : `npm start`.

**GÉNIAL, NOTRE APPLICATION TOURNE**

Pour la tester, il faut aller sur la bonne URL.
- Aller dans Kourou pour retrouver le nom de domaine de la VM : ce qu'on trouve dans `Adresse de la machine`.
- Ajouter le port 3000 à la fin de l'URL : `:3000`.
- Puis feu, on peut tester l'application en prod, notamment en remplissant le formulaire.
    - Pour vérifier que tout marche bien, on peut se reconnecter au `psql` et faire un `SELECT * FROM messages;` pour voir si le message a bien été enregistré.

> Remarque : Chez O'clock, certains ports (dont le 3000) ne sont pas ouvert au partage externe. Donc si on veut que quelqu'un d'autre puisse tester l'application, il faut changer le port dans le fichier `.env` pour mettre le port 8080 (par exemple).

## Et si un dev fait des modifs dans le code ?

Si un dev fait des modifs dans le code, on va vouloir que ces modifs passent sur la production à un moment donné pour pouvoir les utiliser.
Comment est-ce que ça fonctionne ?

- Le dev fait son code comme d'habitude sur sa machine.
- Puis il fait ses commit et push sur GitHub.
- Sur le serveur de prod (ici la VM), on se place dans le dossier du projet.
- Puis on fait un `git pull` pour récupérer les dernières modifs.
    - Si jamais il y a des nouvelles dépendances, on fait un `npm install --omit=dev` pour les installer.
    - Si jamais il y a des modifs en BDD (nouvelles tables, colonnes, etc.), on fait un `npm run db:create` pour appliquer les modifs en BDD.
- Puis on redémarre le serveur : `npm start`... Et voilà, les modifications sont en production.

## Utilisation d'un reverse proxy : Nginx

Un reverse proxy est un serveur intermédiaire qui reçoit les requêtes des clients et les transmet au serveur d'application, puis répond au client (en gros, ça gère les requêtes HTTP). Il peut offrir plusieurs avantages, notamment :
- Sécurité : Il peut ajouter une couche de sécurité en filtrant les requêtes malveillantes avant qu'elles n'atteignent le serveur d'application.
- Performance : Il peut mettre en cache les réponses du serveur d'application, réduisant ainsi la charge sur ce dernier et améliorant les temps de réponse pour les clients.
- Gestion des certificats SSL : Il peut gérer les certificats SSL, permettant ainsi de sécuriser les communications entre les clients et le serveur d'application.
- Distribution de charge (load balancing) : Il peut répartir les requêtes entre plusieurs serveurs d'application, améliorant ainsi la disponibilité et la scalabilité de l'application.

En gros, Nginx (ou Apache) serait utile pour remplacer Node.js *(uniquement sur la partie serveur web, pas exécution du code)* pour un projet à fort traffic particulièrement, ou nécessitant une sécurité accrue, ou nécessitant des perfs optimales, etc...

### Installation de Nginx

```bash
sudo apt install nginx
```

Si il demande une validation, on fait `Y`.

### Configuration de Nginx

On va créer un fichier de configuration pour Nginx :

```bash
sudo nano /etc/nginx/sites-available/livre-d-or
```

On y met le contenu suivant :

```nginx
server {
    listen 80;
    server_name <votre-adresse>;
    location / {
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
        proxy_pass http://127.0.0.1:3000;
    }
}
```

Remplacer `<votre-adresse>` par le nom de domaine du serveur : "Adresse de la machine" sur Kourou.

Puis on enregistre et on quitte : `Ctrl + X` puis `Y` puis `Entrée`.

On va ensuite activer ce fichier de configuration :

- Supprimez le lien symbolique qui ne sera plus nécessaire : `sudo rm /etc/nginx/sites-enabled/default`.
- Créez un lien symbolique vers le fichier de configuration que vous avez créé : `sudo ln -s /etc/nginx/sites-available/livre-d-or /etc/nginx/sites-enabled/`.
- Vérifiez que la configuration est correcte : `sudo nginx -t`.
- Redémarrez Nginx pour appliquer les modifications : `sudo systemctl restart nginx`.

On peut maintenant relancer l'application avec `npm start` et maintenant, c'est Nginx qui va servir l'application au lieu de Node.js.
