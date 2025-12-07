import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';

export type TopupRecordInput = {
  orgClientId: string;
  topupDate: Date;
  jenis: string;
  clientTopup: number;
};

export type TopupFilters = {
  orgClientId: string;
  fromDate?: Date;
  toDate?: Date;
  page: number;
  pageSize: number;
};

export async function createTopupRecord(data: TopupRecordInput) {
  return prisma.topupRecord.create({ data });
}

export async function listTopupRecords(filters: TopupFilters) {
  const where: Prisma.TopupRecordWhereInput = {
    orgClientId: filters.orgClientId,
  };
  if (filters.fromDate || filters.toDate) {
    where.topupDate = {};
    if (filters.fromDate) {
      where.topupDate.gte = filters.fromDate;
    }
    if (filters.toDate) {
      where.topupDate.lte = filters.toDate;
    }
  }

  const skip = (filters.page - 1) * filters.pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.topupRecord.findMany({
      where,
      orderBy: [{ topupDate: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: filters.pageSize,
    }),
    prisma.topupRecord.count({ where }),
  ]);

  return { items, total };
}

export async function getLatestTopups(orgClientId: string, limit: number) {
  return prisma.topupRecord.findMany({
    where: { orgClientId },
    orderBy: [{ topupDate: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  });
}
