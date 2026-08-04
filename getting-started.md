# Getting Started

## Prerequisites
- Node.js 20+
- Docker (PostgreSQL + Redis)

## Setup
```bash
git clone <repo-url> SkyCompare && cd SkyCompare
cp backend/.env.example backend/.env
cp database/.env.example database/.env
docker compose up -d           # Postgres + Redis
npm install                    # installs all workspaces
npm run build:shared
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev:backend            # http://localhost:3001/api/docs
```
Web: `npm run dev:web` (3000) · Admin: `npm run dev:admin` (3002) · Mobile: see `mobile/README.md`.
