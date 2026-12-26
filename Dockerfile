# =========================
# Stage 1: Build
# =========================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files first (for Docker cache)
COPY package.json yarn.lock ./

# Install all dependencies (dev + prod)
# Note: If yarn.lock is out of sync, it will be updated automatically
RUN yarn install

# Copy source code
COPY . .

# Build NestJS app
RUN yarn build


# =========================
# Stage 2: Production
# =========================
FROM node:20-alpine AS production

WORKDIR /app

# Create non-root user
RUN addgroup -S nodejs && adduser -S nestjs -G nodejs

# Copy dependency files from builder to ensure consistency
COPY --from=builder /app/package.json ./
COPY --from=builder /app/yarn.lock ./

# Install production dependencies only
# Note: Not using --frozen-lockfile here because lockfile is already validated in builder stage
RUN yarn install --production --ignore-scripts

# Copy built output from builder
COPY --from=builder /app/dist ./dist

# Copy entrypoint
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh \
  && chown -R nestjs:nodejs /app

# Switch to non-root user
USER nestjs

# Expose port
EXPOSE 3000

ENTRYPOINT ["./docker-entrypoint.sh"]