# ---------- Build ----------
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# URL de la API que queda "horneada" en el bundle (se resuelve en el navegador del host)
ARG PUBLIC_API_URL=http://localhost:5169
ENV PUBLIC_API_URL=$PUBLIC_API_URL

RUN npm run build

# ---------- Runtime ----------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./

EXPOSE 4321

CMD ["npx", "astro", "preview", "--host", "0.0.0.0", "--port", "4321"]
