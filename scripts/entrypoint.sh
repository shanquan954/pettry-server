#!/bin/sh

set -euo pipefail

echo "[entrypoint] waiting for postgres:5432..."
until nc -z postgres 5432; do
  echo "[entrypoint] postgres not ready, retry in 2s"
  sleep 2
done
echo "[entrypoint] postgres is ready"

echo "[entrypoint] waiting for redis:6379..."
until nc -z redis 6379; do
  echo "[entrypoint] redis not ready, retry in 2s"
  sleep 2
done
echo "[entrypoint] redis is ready"

echo "[entrypoint] running migrations..."
npm run migration:run

echo "[entrypoint] starting application via pm2..."
exec pm2-runtime ecosystem.config.js


