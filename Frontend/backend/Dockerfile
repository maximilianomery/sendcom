FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY server.js db.js ./
COPY routes ./routes

USER node

EXPOSE 5000

CMD ["node", "server.js"]
