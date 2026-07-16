# ============================================================
# docker/server.Dockerfile
# Node.js/Express server container
# ============================================================

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy package files
COPY server/package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev --silent

# Copy application source
COPY server/ ./

# Create uploads and logs directories
RUN mkdir -p uploads logs

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser  -S nodejs -u 1001

# Set ownership
RUN chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 5000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
