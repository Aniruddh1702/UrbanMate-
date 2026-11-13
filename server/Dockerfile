# ==============================================================================
# UrbanMate Server - Production Multi-Stage Dockerfile
# ==============================================================================

# Stage 1: Build stage (Standard Node 20 includes build tools: python3, make, gcc/g++)
FROM node:20 AS builder

WORKDIR /app

# Copy root manifests and workspace package manifests
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY server/package.json ./server/
COPY client/package.json ./client/

# Install dependencies for shared and server workspaces
RUN npm ci --workspace=@urbanmate/shared --workspace=urbanmate-server

# Copy source code
COPY packages/shared/ ./packages/shared/
COPY server/ ./server/
COPY docs/openapi.yaml ./docs/openapi.yaml

# Build shared types/contracts first, then compile server TypeScript
RUN npm run build --workspace=@urbanmate/shared && \
    npm run build --workspace=urbanmate-server

# Prune devDependencies for production
RUN npm prune --production

# Stage 2: Production Runtime Stage (Debian Bookworm Slim for glibc ABI compatibility)
FROM node:20-bookworm-slim AS runner

WORKDIR /app

# Create non-root application user
RUN groupadd --system --gid 1001 nodejs && \
    useradd --system --uid 1001 -g nodejs urbanmate

ENV NODE_ENV=production
ENV PORT=5000

# Copy node_modules and built artifacts with proper permissions
COPY --from=builder --chown=urbanmate:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=urbanmate:nodejs /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=urbanmate:nodejs /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=builder --chown=urbanmate:nodejs /app/server/dist ./server/dist
COPY --from=builder --chown=urbanmate:nodejs /app/server/package.json ./server/package.json
COPY --from=builder --chown=urbanmate:nodejs /app/docs/openapi.yaml ./docs/openapi.yaml
COPY --from=builder --chown=urbanmate:nodejs /app/docs/openapi.yaml ./server/docs/openapi.yaml

USER urbanmate

EXPOSE 5000

# Container healthcheck targeting Express health probe using Node.js built-in fetch
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:5000/api/v1/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

WORKDIR /app/server
CMD ["node", "dist/server.js"]
