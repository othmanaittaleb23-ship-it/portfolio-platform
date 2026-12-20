# Étape 1 : Build de l'application Angular
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Étape 2 : Servir l'application avec Nginx
FROM nginx:alpine
# Supprime la page par défaut de Nginx
RUN rm -rf /usr/share/nginx/html/*
# Copie le build Angular (vérifiez le chemin exact dans votre angular.json)
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
# Configuration Nginx pour gérer les routes Angular (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]