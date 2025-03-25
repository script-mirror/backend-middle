ARG NODE_IMAGE_VERSION=20

FROM node:${NODE_IMAGE_VERSION} AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm
WORKDIR /app
COPY package.json ./package.json
COPY pnpm-lock.yaml ./pnpm-lock.yaml
COPY .npmrc ./.npmrc

FROM base AS prod-deps
ARG GITHUB_NPM_TOKEN_ARG
ENV GITHUB_NPM_TOKEN=$GITHUB_NPM_TOKEN_ARG
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile

FROM base AS build
ARG GITHUB_NPM_TOKEN_ARG
ENV GITHUB_NPM_TOKEN=$GITHUB_NPM_TOKEN_ARG
RUN pnpm add -g @nestjs/cli
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile
COPY . /app
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm run build

FROM node:${NODE_IMAGE_VERSION}
WORKDIR /app

# Create data directory with proper permissions before switching to node user
RUN mkdir -p /app/data/geojson && chown -R node:node /app

# Copy GeoJSON data files from source to the container
COPY --chown=node:node src/geojson/data/*.json /app/data/geojson/

USER node
COPY --chown=node:node --from=prod-deps /app/package.json ./package.json
COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/dist ./dist

# Set NODE_ENV environment variable
ENV NODE_ENV=production

EXPOSE 3000
CMD [ "node", "dist/main.js" ]