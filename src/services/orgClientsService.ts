import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';

export type OrgClientFilters = {
  search?: string;
  isActive?: boolean;
};

export async function createOrgClient(data: { code: string; name: string }) {
  return prisma.orgClient.create({ data });
}

export async function listOrgClients(filters: OrgClientFilters = {}) {
  const where: Prisma.OrgClientWhereInput = {};
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { code: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  if (typeof filters.isActive === 'boolean') {
    where.isActive = filters.isActive;
  }

  return prisma.orgClient.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrgClientById(id: string) {
  return prisma.orgClient.findUnique({ where: { id } });
}

export async function getOrgClientByCode(code: string) {
  return prisma.orgClient.findUnique({ where: { code } });
}
