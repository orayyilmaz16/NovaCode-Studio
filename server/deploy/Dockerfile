# NovaCode senkron sunucusu: yalnız çalışma zamanı bağımlılıkları, root olmayan kullanıcı.
# Derleme bağlamı depo kökü: docker compose build (docker-compose.yml bunu ayarlar).
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
ENV NODE_ENV=production
WORKDIR /app
# Bağımlılıklar server/deploy/package-lock.json ile kilitli (bütünlük özetli); sürümler kök package.json ile aynı
COPY server/deploy/package.json server/deploy/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund --ignore-scripts && npm cache clean --force
COPY server/sync-server.mjs ./sync-server.mjs
COPY server/invite.mjs ./invite.mjs
USER node
EXPOSE 1234
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:1234/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "sync-server.mjs"]
