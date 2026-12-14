FROM node:22-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0
ENV DATA_DIR=/data

COPY package.json ./
COPY server.js index.html styles.css app.js manifest.json sw.js ./
COPY assets ./assets
COPY data/siteData.json ./data/siteData.json

RUN mkdir -p /data && chown -R node:node /app /data
USER node

EXPOSE 8080
CMD ["node", "server.js"]
