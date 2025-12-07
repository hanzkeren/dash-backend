import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';

export type CampaignReportInput = {
  orgClientId: string;
  reportDate: Date;
  accountId: string;
  clientSpend: number;
};

export type CampaignReportFilters = {
  orgClientId: string;
  fromDate?: Date;
  toDate?: Date;
  page: number;
  pageSize: number;
};

export async function createCampaignReport(data: CampaignReportInput) {
  return prisma.campaignReport.create({ data });
}

export async function listCampaignReports(filters: CampaignReportFilters) {
  const where: Prisma.CampaignReportWhereInput = {
    orgClientId: filters.orgClientId,
  };
  if (filters.fromDate || filters.toDate) {
    where.reportDate = {};
    if (filters.fromDate) {
      where.reportDate.gte = filters.fromDate;
    }
    if (filters.toDate) {
      where.reportDate.lte = filters.toDate;
    }
  }

  const skip = (filters.page - 1) * filters.pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.campaignReport.findMany({
      where,
      orderBy: [{ reportDate: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: filters.pageSize,
    }),
    prisma.campaignReport.count({ where }),
  ]);

  return { items, total };
}

export async function getLatestCampaignReports(orgClientId: string, limit: number) {
  return prisma.campaignReport.findMany({
    where: { orgClientId },
    orderBy: [{ reportDate: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  });
}
