import { Router } from 'express';
import { z } from 'zod';
import { DEFAULT_CURRENCY } from '../config/constants';
import { getOrgClientByCode } from '../services/orgClientsService';
import { calculateClientSummary } from '../services/summaryService';
import { getLatestCampaignReports, listCampaignReports } from '../services/campaignReportsService';
import { getLatestTopups, listTopupRecords } from '../services/topupsService';
import { AppError } from '../utils/appError';

const router = Router();

const dashboardQuerySchema = z.object({
  orgClientCode: z.string().min(1),
  fromDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  toDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
});

const clientListQueryBase = z.object({
  orgClientCode: z.string().min(1),
  fromDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  toDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const formatDate = (date: Date) => date.toISOString().split('T')[0];

/**
 * GET /api/client/dashboard?orgClientCode=alpha-demo&fromDate=2025-12-01&toDate=2025-12-31
 * curl "http://localhost:3000/api/client/dashboard?orgClientCode=alpha-demo&fromDate=2025-12-01&toDate=2025-12-31"
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const query = dashboardQuerySchema.parse(req.query);
    if (query.fromDate && query.toDate && query.fromDate > query.toDate) {
      throw new AppError(400, 'fromDate must be before toDate');
    }

    const orgClient = await getOrgClientByCode(query.orgClientCode);
    if (!orgClient) {
      throw new AppError(404, 'OrgClient not found');
    }

    const fromDate = query.fromDate ? new Date(query.fromDate) : undefined;
    const toDate = query.toDate ? new Date(query.toDate) : undefined;

    const summaryFilters = {
      orgClientId: orgClient.id,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    };

    const [summary, latestCampaignReports, latestTopups] = await Promise.all([
      calculateClientSummary(summaryFilters),
      getLatestCampaignReports(orgClient.id, 5),
      getLatestTopups(orgClient.id, 5),
    ]);

    return res.json({
      orgClient: { id: orgClient.id, code: orgClient.code, name: orgClient.name },
      summary: { ...summary, currency: DEFAULT_CURRENCY },
      latestCampaignReports: latestCampaignReports.map((report) => ({
        reportDate: formatDate(report.reportDate),
        accountId: report.accountId,
        clientSpend: Number(report.clientSpend),
        currency: DEFAULT_CURRENCY,
      })),
      latestTopups: latestTopups.map((topup) => ({
        topupDate: formatDate(topup.topupDate),
        jenis: topup.jenis,
        clientTopup: Number(topup.clientTopup),
        currency: DEFAULT_CURRENCY,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/client/campaign-reports?orgClientCode=alpha-demo&fromDate=...&page=1&pageSize=20
 * curl "http://localhost:3000/api/client/campaign-reports?orgClientCode=alpha-demo&page=1&pageSize=20"
 */
router.get('/campaign-reports', async (req, res, next) => {
  try {
    const query = clientListQueryBase.parse(req.query);
    if (query.fromDate && query.toDate && query.fromDate > query.toDate) {
      throw new AppError(400, 'fromDate must be before toDate');
    }

    const orgClient = await getOrgClientByCode(query.orgClientCode);
    if (!orgClient) {
      throw new AppError(404, 'OrgClient not found');
    }

    const fromDate = query.fromDate ? new Date(query.fromDate) : undefined;
    const toDate = query.toDate ? new Date(query.toDate) : undefined;

    const { items, total } = await listCampaignReports({
      orgClientId: orgClient.id,
      page: query.page,
      pageSize: query.pageSize,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    });

    const itemsWithCurrency = items.map((item) => ({
      ...item,
      clientSpend: Number(item.clientSpend),
      currency: DEFAULT_CURRENCY,
    }));

    return res.json({ items: itemsWithCurrency, total, page: query.page, pageSize: query.pageSize });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/client/topups?orgClientCode=alpha-demo&fromDate=...&page=1&pageSize=20
 * curl "http://localhost:3000/api/client/topups?orgClientCode=alpha-demo&page=1&pageSize=20"
 */
router.get('/topups', async (req, res, next) => {
  try {
    const query = clientListQueryBase.parse(req.query);
    if (query.fromDate && query.toDate && query.fromDate > query.toDate) {
      throw new AppError(400, 'fromDate must be before toDate');
    }

    const orgClient = await getOrgClientByCode(query.orgClientCode);
    if (!orgClient) {
      throw new AppError(404, 'OrgClient not found');
    }

    const fromDate = query.fromDate ? new Date(query.fromDate) : undefined;
    const toDate = query.toDate ? new Date(query.toDate) : undefined;

    const { items, total } = await listTopupRecords({
      orgClientId: orgClient.id,
      page: query.page,
      pageSize: query.pageSize,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    });

    const itemsWithCurrency = items.map((item) => ({
      ...item,
      clientTopup: Number(item.clientTopup),
      currency: DEFAULT_CURRENCY,
    }));

    return res.json({ items: itemsWithCurrency, total, page: query.page, pageSize: query.pageSize });
  } catch (error) {
    return next(error);
  }
});

export default router;
