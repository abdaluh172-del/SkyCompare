import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Reference airports
  await prisma.airport.createMany({
    data: [
      { iata: 'RUH', name: 'King Khalid Intl', city: 'Riyadh', country: 'SA' },
      { iata: 'JED', name: 'King Abdulaziz Intl', city: 'Jeddah', country: 'SA' },
      { iata: 'DXB', name: 'Dubai Intl', city: 'Dubai', country: 'AE' },
      { iata: 'LON', name: 'London (All)', city: 'London', country: 'GB' },
      { iata: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'TR' },
    ],
    skipDuplicates: true,
  });

  // Providers
  await prisma.provider.upsert({
    where: { name: 'mock' },
    create: { name: 'mock', type: 'FLIGHT', priority: 1, isEnabled: true },
    update: {},
  });
  await prisma.provider.upsert({
    where: { name: 'duffel' },
    create: { name: 'duffel', type: 'FLIGHT', priority: 10, isEnabled: false },
    update: {},
  });

  console.log('✅ Seed complete');
}
main().finally(() => prisma.$disconnect());
