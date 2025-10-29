# syntax=docker/dockerfile:1

ARG NODE_VERSION=22.20.0
ARG PNPM_VERSION=10.6.5

FROM node:${NODE_VERSION}-alpine AS base

WORKDIR /usr/src/app

RUN --mount=type=cache,target=/root/.npm \
    npm install -g pnpm@${PNPM_VERSION}

RUN npm install pm2 -g

################################################################################
FROM base AS deps

RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=pnpm-lock.yaml,target=pnpm-lock.yaml \
    --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

################################################################################
FROM deps AS build

COPY . .

RUN pnpm run build

################################################################################
FROM deps AS final

RUN mkdir -p logs/ && chmod -R 777 logs/

# install netcat for simple TCP readiness checks
USER root
RUN apk add --no-cache netcat-openbsd
USER node

COPY package.json .
COPY ecosystem.config.js .
COPY tsconfig.json .
COPY scripts ./scripts
COPY src ./src

COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist

# ensure entrypoint scripts are executable
USER root
RUN chmod +x scripts/*.sh
USER node


# Expose the port that the application listens on.
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD ["node", "-e", "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"]

# Use entrypoint script to wait for deps, run migrations and start app
CMD ["sh", "scripts/entrypoint.sh"]