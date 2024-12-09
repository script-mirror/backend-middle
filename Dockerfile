ARG NODE_IMAGE_VERSION=20-alpine

FROM node:${NODE_IMAGE_VERSION} AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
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
USER node
COPY --chown=node:node --from=prod-deps /app/package.json ./package.json
COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/dist ./dist
COPY --chown=node:node --from=build /app/templates ./templates
EXPOSE 3000
CMD [ "node", "dist/main.js" ]