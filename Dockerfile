FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@11.16.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN pnpm build && pnpm prune --prod

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN groupadd --system --gid 10001 nexact \
    && useradd --system --uid 10001 --gid nexact --home-dir /app nexact
COPY --from=build --chown=nexact:nexact /app/node_modules ./node_modules
COPY --from=build --chown=nexact:nexact /app/dist ./dist
COPY --from=build --chown=nexact:nexact /app/package.json ./package.json
COPY --chown=nexact:nexact db ./db
COPY --chown=nexact:nexact scripts/founder-pilot-preflight.mjs scripts/founder-pilot-http-check.mjs scripts/founder-reconcile.mjs scripts/founder-operator-activate.mjs ./scripts/
USER nexact
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/v1/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
CMD ["node", "dist/main.js"]
