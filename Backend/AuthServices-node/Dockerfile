FROM node:22-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

RUN mkdir -p /app/data && chown -R node:node /app/data
VOLUME /app/data
USER node

ENV PORT=5169
EXPOSE 5169

CMD ["node", "src/index.js"]
