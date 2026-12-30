FROM node:22-bookworm-slim AS bau
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Öffentliche Angaben werden beim Bau fest eingesetzt. Geheimnisse gehören nur in die Laufzeit.
ARG SITE_MODE=staging
ARG SITE_URL OPERATOR_NAME OPERATOR_STREET OPERATOR_CITY OPERATOR_REPRESENTED_BY OPERATOR_EMAIL OPERATOR_PHONE OPERATOR_VAT_ID OPERATOR_LEGAL_FORM OPERATOR_WHATSAPP OPERATOR_HOSTING OPERATOR_LOG_DAYS CONTACT_CALLBACK HERO_VARIANTE TAX_MODE APPROVED_PRICES APPROVED_PRIVACY APPROVED_IMPRINT APPROVED_TERMS CHECKER_ENABLED MEASURE_FUNNEL KI_TRAINING RETENTION_INQUIRY_DAYS
RUN npm run build

FROM node:22-bookworm-slim AS web
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 NEXT_TELEMETRY_DISABLED=1
COPY --from=bau --chown=node:node /app/.next/standalone ./
COPY --from=bau --chown=node:node /app/.next/static ./.next/static
COPY --from=bau --chown=node:node /app/public ./public
USER node
CMD ["node", "server.js"]

FROM node:22-bookworm-slim AS werkzeug
WORKDIR /app
COPY --from=bau --chown=node:node /app ./
USER node
CMD ["node", "--conditions=react-server", "--import", "tsx", "scripts/migrate.ts"]

FROM node:22-bookworm-slim AS checker
WORKDIR /app
COPY --from=bau --chown=node:node /app/node_modules ./node_modules
COPY --from=bau --chown=node:node /app/package.json /app/tsconfig.json ./
COPY --from=bau --chown=node:node /app/services ./services
COPY --from=bau --chown=node:node /app/src/lib/check ./src/lib/check
USER node
ENV NODE_ENV=production CHECKER_HOST=0.0.0.0
CMD ["node", "--import", "tsx", "services/checker/server.ts"]
