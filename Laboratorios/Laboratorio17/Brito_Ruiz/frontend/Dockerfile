# ETAPA 1: compilar Angular 22 con un Node compatible
FROM node:22-alpine AS build
WORKDIR /site
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

# ETAPA 2: publicar solo los archivos estáticos con Nginx
FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist/tienda-frontend/browser/ /usr/share/nginx/html/
EXPOSE 80
