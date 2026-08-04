#!/usr/bin/env bash
# Start infra + backend for local development.
set -euo pipefail
docker compose up -d
npm run build:shared
npm run db:generate
npm run dev:backend
