#!/usr/bin/env bash
# Placeholder deploy script for our private server.
# Build images, run migrations, then start via docker compose (prod file).
set -euo pipefail
echo "Building..."
npm run build:shared
npm run build -w @skycompare/backend
echo "Applying migrations..."
npm run migrate:deploy -w @skycompare/database
echo "Done. Start services with your process manager / compose.prod.yml"
