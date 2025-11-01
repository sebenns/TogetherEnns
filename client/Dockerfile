FROM node:16-alpine AS base

# Dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json .

RUN npm ci


# Build
FROM deps AS build
WORKDIR /app
COPY . .

RUN npm run build

# Prod
FROM nginx:alpine as prod
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
