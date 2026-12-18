FROM node:24-alpine AS build
WORKDIR /app
ARG PRIMEUI_LICENSE=""
ENV PRIMEUI_LICENSE=$PRIMEUI_LICENSE
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY server ./server
COPY tools ./tools
COPY src/app/core/models.ts ./src/app/core/models.ts
COPY --from=build /app/dist ./dist
ENV PORT=4180
ENV HOST=0.0.0.0
EXPOSE 4180
CMD ["node", "server/index.mjs"]
