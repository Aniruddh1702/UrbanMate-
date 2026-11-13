# ==============================================================================
# UrbanMate Client - Production Multi-Stage Dockerfile
# ==============================================================================

# Stage 1: Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy manifests
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY client/package.json ./client/

# Install dependencies for client and shared workspaces only
RUN npm ci --workspace=@urbanmate/shared --workspace=client

# Copy source code
COPY packages/shared/ ./packages/shared/
COPY client/ ./client/

# Build shared package and Next.js standalone bundle
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build --workspace=@urbanmate/shared && \
    npm run build --workspace=client

# Stage 2: Production Runtime Stage
FROM node:20-alpine AS runner

WORKDIR /app

# Create non-root application user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 urbanmate

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Copy standalone output and static assets
COPY --from=builder --chown=urbanmate:nodejs /app/client/.next/standalone ./
COPY --from=builder --chown=urbanmate:nodejs /app/client/.next/static ./client/.next/static
COPY --from=builder --chown=urbanmate:nodejs /app/client/public ./client/public

USER urbanmate

EXPOSE 3000

# Container healthcheck targeting Next.js homepage
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/ || exit 1

WORKDIR /app/client
CMD ["node", "server.js"]
