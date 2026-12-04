FROM node:22.22.3-alpine AS build
WORKDIR /site
COPY package.json package-lock.json ./
RUN npm ci
COPY . ./
RUN npm run build -- --configuration production

FROM nginx:1.28.3-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist/frontend/browser/ /usr/share/nginx/html/
EXPOSE 80
