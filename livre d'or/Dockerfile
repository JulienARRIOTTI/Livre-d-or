FROM node:lts

WORKDIR /app

COPY . .

# Avec les 2 commandes précédentes, on se retrouve dans le conteneur avec une arborescence identique à celle de notre projet en local :
# /app
#    |-- data
#    |-- docs
#    |-- public
#    |-- src
#    etc...

RUN npm install

EXPOSE 3000

CMD ["npm", "run", "dev"]
