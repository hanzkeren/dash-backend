import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';

export type SummaryFilters = {
  orgClientId: string;
  fromDate?: Date;
  toDate?: Date;
};

export async function calculateClientSummary(filters: SummaryFilters) {
  const topupWhere: Prisma.TopupRecordWhereInput = {
    orgClientId: filters.orgClientId,
  };
  if (filters.fromDate || filters.toDate) {
    topupWhere.topupDate = {};
    if (filters.fromDate) topupWhere.topupDate.gte = filters.fromDate;
    if (filters.toDate) topupWhere.topupDate.lte = filters.toDate;
  }

  const spendWhere: Prisma.CampaignReportWhereInput = {
    orgClientId: filters.orgClientId,
  };
  if (filters.fromDate || filters.toDate) {
    spendWhere.reportDate = {};
    if (filters.fromDate) spendWhere.reportDate.gte = filters.fromDate;
    if (filters.toDate) spendWhere.reportDate.lte = filters.toDate;
  }

  const [topupSum, spendSum] = await prisma.$transaction([
    prisma.topupRecord.aggregate({ _sum: { clientTopup: true }, where: topupWhere }),
    prisma.campaignReport.aggregate({ _sum: { clientSpend: true }, where: spendWhere }),
  ]);

  const totalTopup = Number(topupSum._sum.clientTopup ?? 0);
  const totalSpend = Number(spendSum._sum.clientSpend ?? 0);
  const sisaSaldo = Number((totalTopup - totalSpend).toFixed(2));

  return { totalTopup, totalSpend, sisaSaldo };
}
