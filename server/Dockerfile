FROM node:24.18.0-alpine
WORKDIR /app
COPY server/saathi.mjs ./server/saathi.mjs
COPY src/content/saathi.json ./src/content/saathi.json
USER node
EXPOSE 8090
CMD ["node", "server/saathi.mjs"]
