# ---------- Build ----------
# Angular 12 requiere Node <=16 oficialmente; Node 18 + openssl-legacy-provider
# replica el comportamiento del script de build original en Windows.
FROM node:18-slim AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ENV NODE_OPTIONS=--openssl-legacy-provider
RUN npx ng build --configuration production

# ---------- Runtime ----------
FROM nginx:alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/sendcom-notas-angular /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://localhost/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
