# The hosted MCP server. Build from the repo root:
#   docker build -t acme-mcp .
#
# It ships the server, the capabilities it runs and the built card UI. It does not ship the CLI (packages/cli): the
# server never shells out to it, so there is nothing on the box that runs arbitrary commands.

FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY packages/core/package.json packages/core/
COPY packages/ui/package.json packages/ui/
COPY packages/mcp-server/package.json packages/mcp-server/
RUN pnpm install --frozen-lockfile --filter "@acme/mcp-server..."
COPY packages/core packages/core
COPY packages/ui packages/ui
COPY packages/mcp-server packages/mcp-server
RUN pnpm --filter @acme/ui build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app /app
USER node
EXPOSE 8080
ENV PORT=8080
# tsx runs the TypeScript directly (no compile step); it resolves from the server's own package.
WORKDIR /app/packages/mcp-server
CMD ["node", "--import", "tsx", "src/main.ts"]
