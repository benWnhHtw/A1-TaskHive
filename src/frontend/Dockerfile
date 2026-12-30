# Schritt 1: Vue-App bauen
FROM node:22-alpine AS build
WORKDIR /app

# Erst nur die Paketlisten kopieren, damit Docker die Installation cachen kann
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Diese Werte werden beim Bauen fest in die App geschrieben
ARG VITE_API_GATEWAY_URL=/api
ARG VITE_USE_MOCKS=false
RUN npm run build

# Schritt 2: Nur die fertigen Dateien mit nginx ausliefern (ohne Quellcode)
FROM nginx:1.28-alpine

# Adresse des Backends, beim Start mit -e BACKEND_URL=... änderbar
ENV BACKEND_URL=http://backend:8080
# Stellt NGINX_LOCAL_RESOLVERS für die nginx-Vorlage bereit
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
