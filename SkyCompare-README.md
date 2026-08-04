<div align="center">

# ✈️ SkyCompare

**منصة سفر ذكية لمقارنة أسعار الطيران في مكان واحد — من الأرخص إلى الأغلى.**
_A smart flight‑comparison platform: web, mobile, admin, and a private API._

[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=github-actions&logoColor=white)](./.github/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Backend](https://img.shields.io/badge/Backend-NestJS-E0234E?logo=nestjs&logoColor=white)](./backend)
[![Web](https://img.shields.io/badge/Web-Next.js-000000?logo=nextdotjs&logoColor=white)](./frontend-web)
[![Mobile](https://img.shields.io/badge/Mobile-Expo-000020?logo=expo&logoColor=white)](./mobile)

</div>

---

## نظرة عامة · Overview

SkyCompare منصة متكاملة تبحث عن تذاكر الطيران وتقارن أسعارها من عدة مزودين،
وتعرضها **مرتّبة من الأرخص إلى الأغلى** بناءً على **التكلفة الحقيقية** (التذكرة + الضرائب +
الأمتعة + المقعد + الرسوم). كل الطلبات تمرّ عبر خادمنا الخاص؛ العميل لا يتصل بمزودي
البيانات مباشرة. صُمّم النظام ليتوسّع لاحقًا (فنادق، سيارات، تأمين، eSIM…) دون إعادة بناء.

## البنية · Monorepo structure

```
SkyCompare/
├── backend/        # الخادم الخاص (NestJS API + business logic)
├── frontend-web/   # الموقع (Next.js · ar/en · dark mode)
├── mobile/         # تطبيق Android و iPhone (Expo / React Native)
├── admin-panel/    # لوحة التحكم (Next.js)
├── shared/         # الأكواد والأنواع المشتركة (@skycompare/shared)
├── database/       # مخطط قاعدة البيانات والهجرات (Prisma · @skycompare/database)
├── docs/           # التوثيق
├── scripts/        # سكربتات التشغيل والنشر
├── tests/          # اختبارات شاملة
├── .github/workflows/  # GitHub Actions (CI + secrets guard)
├── docker-compose.yml  # PostgreSQL + Redis
├── LICENSE · README.md
```

## المكوّنات التقنية · Tech stack

| الطبقة | التقنية |
|-------|---------|
| Backend | NestJS · TypeScript · Prisma · JWT (argon2) |
| Database | PostgreSQL · Redis (cache) |
| Web / Admin | Next.js 14 · next-intl · Tailwind |
| Mobile | Expo · React Native · expo-router |
| AI | Anthropic Claude (مساعد سفر ذكي) |
| DevOps | Docker Compose · GitHub Actions |

## التشغيل السريع · Quick start

```bash
# 1) الإعدادات
cp backend/.env.example backend/.env
cp database/.env.example database/.env
cp .env.example .env

# 2) قاعدة البيانات و Redis
docker compose up -d

# 3) التثبيت والبناء
npm install
npm run build:shared
npm run db:generate && npm run db:migrate && npm run db:seed

# 4) التشغيل
npm run dev:backend   # API  → http://localhost:3001/api/docs
npm run dev:web       # Web  → http://localhost:3000
npm run dev:admin     # Admin→ http://localhost:3002
```

للجوال: راجع [`mobile/README.md`](./mobile/README.md).
دليل مفصّل: [`docs/getting-started.md`](./docs/getting-started.md).

## الميزات · Features

- بحث موحّد عبر عدة مزودين مع إزالة التكرار والترتيب (الأرخص/الأسرع/أقل توقفات/أفضل قيمة).
- فلاتر احترافية (السعر، الشركة، مباشر، توقفات، المدة، الأوقات، الدرجة).
- **مقارنة التكلفة الحقيقية** لا سعر التذكرة وحده.
- مساعد سفر ذكي بالذكاء الاصطناعي، وتنبيهات أسعار، ومفضلة وسجل بحث.
- حسابات وصلاحيات، ولوحة إدارة، وكاش لتسريع النتائج.
- ثنائية اللغة (عربي/إنجليزي) ووضع ليلي وتصميم متجاوب.

## الأمان · Security

- لا توجد أي مفاتيح أو كلمات مرور داخل الكود — كل شيء عبر `.env` (غير مرفوع).
- ملفات `.env.example` فقط هي المرفوعة، وهناك فحص CI يمنع رفع أي `.env`.
- كلمات المرور مشفّرة (argon2)، ومصادقة JWT مع تجديد الجلسات.

## الترخيص · License

[MIT](./LICENSE)
