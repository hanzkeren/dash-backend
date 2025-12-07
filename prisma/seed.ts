import { config } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';

config();

const datasourceUrl = process.env.DATABASE_URL;
if (!datasourceUrl) {
  throw new Error('DATABASE_URL is not configured');
}

const pool = new Pool({ connectionString: datasourceUrl });
const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

async function main() {
  await prisma.admin.upsert({
    where: { username: 'hanzkeren' },
    update: {},
    create: { username: 'hanzkeren', passwordHash: 'dummy-hash' },
  });

  const alphaDemo = await prisma.orgClient.upsert({
    where: { code: 'alpha-demo' },
    update: { name: 'Alpha Demo' },
    create: { code: 'alpha-demo', name: 'Alpha Demo' },
  });

  const betaDemo = await prisma.orgClient.upsert({
    where: { code: 'beta-demo' },
    update: { name: 'Beta Demo' },
    create: { code: 'beta-demo', name: 'Beta Demo' },
  });

  await prisma.campaignReport.deleteMany({});
  await prisma.topupRecord.deleteMany({});

  const today = new Date();
  const daysAgo = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - days);
    return d;
  };

  await prisma.campaignReport.createMany({
    data: [
      {
        orgClientId: alphaDemo.id,
        reportDate: daysAgo(1),
        accountId: '123-456-7890',
        clientSpend: 500000,
      },
      {
        orgClientId: alphaDemo.id,
        reportDate: daysAgo(2),
        accountId: '123-456-7890',
        clientSpend: 320000,
      },
      {
        orgClientId: betaDemo.id,
        reportDate: daysAgo(1),
        accountId: '789-000-1111',
        clientSpend: 150000,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.topupRecord.createMany({
    data: [
      {
        orgClientId: alphaDemo.id,
        topupDate: daysAgo(3),
        jenis: 'Transfer BCA',
        clientTopup: 1000000,
      },
      {
        orgClientId: alphaDemo.id,
        topupDate: daysAgo(10),
        jenis: 'Transfer Mandiri',
        clientTopup: 2000000,
      },
      {
        orgClientId: betaDemo.id,
        topupDate: daysAgo(5),
        jenis: 'Transfer BNI',
        clientTopup: 750000,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed data created');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
