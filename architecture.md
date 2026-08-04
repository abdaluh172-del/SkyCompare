# SkyCompare — Architecture

## Monorepo layout
- **shared/** — `@skycompare/shared`: domain types/DTOs/constants (single source of truth).
- **database/** — `@skycompare/database`: Prisma schema, migrations, seed, generated client.
- **backend/** — NestJS API + business logic (Clean/modular architecture).
- **frontend-web/** — Next.js public site (i18n ar/en, dark mode).
- **admin-panel/** — Next.js admin dashboard.
- **mobile/** — Expo React Native app (Android + iOS).

## Request flow (client never touches providers directly)
```
Web / Mobile / Admin
        │  HTTPS
        ▼
   Backend (NestJS)  ──► Auth / Cache (Redis) / Business rules
        │
        ├─► Provider layer (Duffel, Amadeus, airline APIs…)
        │      normalize → dedupe → true-cost → sort → filter
        ├─► PostgreSQL (users, favorites, alerts, history…)
        └─► AI assistant (Claude) with flight-search as a tool
```

## Backend layering (per module)
`controller` (HTTP) → `service` (business logic) → `provider`/`prisma` (I/O).
Cross-cutting concerns live in `common/` (guards, decorators, filters).

## Extensibility
New verticals (hotels, cars, insurance, eSIM, activities) are added as:
1. a new `ProviderType` + tables in the schema,
2. a new backend module implementing the same provider pattern,
without modifying existing modules.
