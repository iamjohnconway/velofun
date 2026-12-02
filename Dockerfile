# syntax=docker/dockerfile:1
# ایمیج پایه و رجیستری npm قابل تغییرند (برای میرور داخلی)
ARG NODE_IMAGE=node:20-alpine

# ---------- 1) نصب وابستگی‌ها ----------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ARG NPM_REGISTRY=https://registry.npmjs.org/
COPY package.json package-lock.json* ./
RUN npm config set registry "$NPM_REGISTRY" \
 && if [ -f package-lock.json ]; then npm ci; else npm install; fi

# ---------- 2) بیلد ----------
FROM ${NODE_IMAGE} AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# آدرس استایل نقشه (اختیاری؛ پیش‌فرض OpenFreeMap)
ARG NEXT_PUBLIC_MAP_STYLE=
ENV NEXT_PUBLIC_MAP_STYLE=$NEXT_PUBLIC_MAP_STYLE
RUN npm run build

# ---------- 3) اجرا ----------
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
