import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { getOrgClientById } from '../services/orgClientsService';
import { createCampaignReport, listCampaignReports } from '../services/campaignReportsService';
import { AppError } from '../utils/appError';

const router = Router();

const createCampaignReportSchema = z.object({
  orgClientId: z.string().uuid(),
  reportDate: z.string().regex(/\d{4}-\d{2}-\d{2}/, 'reportDate must be YYYY-MM-DD'),
  accountId: z.string().min(1),
  clientSpend: z.number().positive(),
});

const listCampaignReportsQuerySchema = z.object({
  orgClientId: z.string().uuid(),
  fromDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  toDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * POST /api/admin/campaign-reports
 * curl -X POST http://localhost:3000/api/admin/campaign-reports \\
 *   -H "Authorization: Bearer <ADMIN_TOKEN>" \\
 *   -H "Content-Type: application/json" \\
 *   -d '{
 *     "orgClientId": "<uuid>",
 *     "reportDate": "2025-12-07",
 *     "accountId": "123-456-7890",
 *     "clientSpend": 250000.00
 *   }'
 */
router.post('/', async (req, res, next) => {
  try {
    const payload = createCampaignReportSchema.parse(req.body);
    const orgClient = await getOrgClientById(payload.orgClientId);
    if (!orgClient) {
      throw new AppError(404, 'OrgClient not found');
    }

    const created = await createCampaignReport({
      orgClientId: payload.orgClientId,
      reportDate: new Date(payload.reportDate),
      accountId: payload.accountId,
      clientSpend: payload.clientSpend,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return res.status(409).json({ message: 'Campaign report already exists for that date/account' });
    }
    return next(error);
  }
});

/**
 * GET /api/admin/campaign-reports?orgClientId=...&fromDate=...&toDate=...&page=1&pageSize=20
 * curl "http://localhost:3000/api/admin/campaign-reports?orgClientId=<uuid>&page=1&pageSize=20" \\
 *   -H "Authorization: Bearer <ADMIN_TOKEN>"
 */
router.get('/', async (req, res, next) => {
  try {
    const result = listCampaignReportsQuerySchema.parse(req.query);
    if (result.fromDate && result.toDate && result.fromDate > result.toDate) {
      throw new AppError(400, 'fromDate must be before toDate');
    }

    const fromDate = result.fromDate ? new Date(result.fromDate) : undefined;
    const toDate = result.toDate ? new Date(result.toDate) : undefined;

    const dateFilters = {
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    };

    const { items, total } = await listCampaignReports({
      orgClientId: result.orgClientId,
      page: result.page,
      pageSize: result.pageSize,
      ...dateFilters,
    });

    return res.json({ items, total, page: result.page, pageSize: result.pageSize });
  } catch (error) {
    return next(error);
  }
});

export default router;
