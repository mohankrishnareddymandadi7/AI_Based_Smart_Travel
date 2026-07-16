# ============================================================
# docker/client.Dockerfile
# Multi-stage build: React app → Nginx static server
# ============================================================

# ── Stage 1: Build React app ──────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files first for layer caching
COPY client/package*.json ./

RUN npm ci --silent

COPY client/ ./

# Build for production
RUN npm run build

# ── Stage 2: Serve with Nginx ─────────────────────────────────
FROM nginx:1.25-alpine

# Copy built app to nginx HTML directory
COPY --from=builder /app/build /usr/share/nginx/html

# Copy custom nginx config for SPA routing
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
