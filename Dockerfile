FROM node:24-alpine AS base-server
FROM node:16-alpine AS base-client

# Dependencies
FROM base-server AS deps-server
WORKDIR /app/server
COPY server/package*.json .

RUN npm ci

# Build
FROM deps-server AS build-server
WORKDIR /app/server
COPY server .

RUN npm run compile

# Build Client
FROM base-client AS build-client
WORKDIR /app/client
COPY client .

RUN npm ci --legacy-peer-deps
RUN npm run build

# Prod
FROM deps-server AS prod-server
WORKDIR /app/server
COPY --from=build-server /app/server .
COPY --from=build-client /app/client/dist ../client/dist

CMD ["npm", "run", "start"]
