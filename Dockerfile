# ---- builder: discarded after the build --------------------------------
FROM oven/bun:1.4.4-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

# NEXT_PUBLIC_* values are inlined by Next at build time, so they must be
# present in the builder stage (OpenShip passes project env as build args).
ARG NEXT_PUBLIC_API_URL=""
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
RUN bun run build

# ---- runner: this is the image that ships -----------------------------
FROM oven/bun:1.4.4-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# The standalone bundle ships its own package.json; point "start" at the
# self-contained server so OpenShip's `bun run start` keeps working.
RUN bun -e "const fs=require('node:fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));p.scripts={start:'bun server.js'};fs.writeFileSync('package.json',JSON.stringify(p,null,2));"

EXPOSE 4000
CMD ["bun", "server.js"]
