# Single-service deployment image: builds the React client, then serves client + API from one Node 24 process.
FROM node:24-slim
WORKDIR /app

# Build the client
COPY client/package.json client/package-lock.json client/
RUN cd client && npm ci
COPY client/ client/
RUN cd client && npm run build

# Install the server (production deps only; SQLite is built into Node 24)
COPY server/package.json server/package-lock.json server/
RUN cd server && npm ci --omit=dev
COPY server/ server/

# Runtime: /data is where a persistent volume should be mounted so accounts survive restarts
ENV NODE_ENV=production
ENV PORT=4000
ENV DB_PATH=/data/app.db
EXPOSE 4000
CMD ["node", "server/index.js"]
