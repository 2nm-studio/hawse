# Image Hawse : un processus HTTP. Distribution reste un conteneur voisin.
# Ce fichier est construit à distance. Ne pas lancer docker build ici.

FROM oven/bun:1 AS assets
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY resources resources
COPY public public
COPY vite.config.ts tsconfig.json ./
RUN bun run build

FROM rust:1.99-bookworm AS server
WORKDIR /app
COPY Cargo.toml Cargo.lock build.rs ./
COPY src src
COPY database database
COPY resources resources
RUN cargo build --release

FROM debian:bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=server /app/target/release/hawse /usr/local/bin/hawse
COPY --from=assets /app/public ./public
COPY resources ./resources
ENV APP_ENV=production
EXPOSE 8000
CMD ["hawse"]
