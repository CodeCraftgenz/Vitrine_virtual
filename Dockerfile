# =====================================================
# VitrineCraft — Dockerfile produção (Next.js standalone)
# =====================================================

# ----- Estágio 1: dependências -----
FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund

# ----- Estágio 2: build -----
FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_WHATSAPP_NUMBER
ARG NEXT_PUBLIC_INSTAGRAM_HANDLE
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
ENV NEXT_PUBLIC_WHATSAPP_NUMBER=${NEXT_PUBLIC_WHATSAPP_NUMBER}
ENV NEXT_PUBLIC_INSTAGRAM_HANDLE=${NEXT_PUBLIC_INSTAGRAM_HANDLE}

RUN npm run build

# ----- Estágio 3: runner -----
FROM node:22-alpine AS runner
RUN apk add --no-cache libc6-compat dumb-init

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3010
ENV HOSTNAME=0.0.0.0

# Usuário não-root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copia output standalone (já contém node_modules mínimo)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Pasta de uploads + logs (uploads vira volume em prod)
RUN mkdir -p /app/public/uploads/pecas /app/logs && \
    chown -R nextjs:nodejs /app/public/uploads /app/logs

USER nextjs

EXPOSE 3010

# dumb-init como PID 1: trata sinais corretamente (SIGTERM no docker stop)
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
