# Utilisation d'une image légère officielle Node.js Alpine
FROM node:20-alpine

# Définition des variables d'environnement de production
ENV NODE_ENV=production \
    PORT=5000

# Répertoire de travail dans le conteneur
WORKDIR /app

# Copie des fichiers de gestion des paquets
COPY package*.json ./

# Installation des dépendances de production uniquement
RUN npm ci --omit=dev && npm cache clean --force

# Copie du code source de l'application
COPY . .

# Création du dossier data et attribution des permissions à l'utilisateur 'node'
RUN mkdir -p /app/data && chown -R node:node /app

# Utilisation de l'utilisateur non-root par sécurité
USER node

# Exposition du port
EXPOSE 5000

# Vérification de santé du conteneur (Healthcheck)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/todos || exit 1

# Commande pour démarrer le serveur
CMD ["node", "server.js"]
