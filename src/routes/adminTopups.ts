import { Router } from 'express';
import { z } from 'zod';
import { getOrgClientById } from '../services/orgClientsService';
import { createTopupRecord, listTopupRecords } from '../services/topupsService';
import { AppError } from '../utils/appError';

const router = Router();

const createTopupSchema = z.object({
  orgClientId: z.string().uuid(),
  topupDate: z.string().regex(/\d{4}-\d{2}-\d{2}/, 'topupDate must be YYYY-MM-DD'),
  jenis: z.string().min(1),
  clientTopup: z.number().positive(),
});

const listTopupsQuerySchema = z.object({
  orgClientId: z.string().uuid(),
  fromDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  toDate: z.string().regex(/\d{4}-\d{2}-\d{2}/).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * POST /api/admin/topups
 * curl -X POST http://localhost:3000/api/admin/topups \\
 *   -H "Authorization: Bearer <ADMIN_TOKEN>" \\
 *   -H "Content-Type: application/json" \\
 *   -d '{
 *     "orgClientId": "<uuid>",
 *     "topupDate": "2025-12-07",
 *     "jenis": "Transfer BCA",
 *     "clientTopup": 1000000
 *   }'
 */
router.post('/', async (req, res, next) => {
  try {
    const payload = createTopupSchema.parse(req.body);
    const orgClient = await getOrgClientById(payload.orgClientId);
    if (!orgClient) {
      throw new AppError(404, 'OrgClient not found');
    }

    const created = await createTopupRecord({
      orgClientId: payload.orgClientId,
      topupDate: new Date(payload.topupDate),
      jenis: payload.jenis,
      clientTopup: payload.clientTopup,
    });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/admin/topups?orgClientId=...&fromDate=...&toDate=...&page=1&pageSize=20
 * curl "http://localhost:3000/api/admin/topups?orgClientId=<uuid>&page=1&pageSize=20" \\
 *   -H "Authorization: Bearer <ADMIN_TOKEN>"
 */
router.get('/', async (req, res, next) => {
  try {
    const result = listTopupsQuerySchema.parse(req.query);
    if (result.fromDate && result.toDate && result.fromDate > result.toDate) {
      throw new AppError(400, 'fromDate must be before toDate');
    }

    const fromDate = result.fromDate ? new Date(result.fromDate) : undefined;
    const toDate = result.toDate ? new Date(result.toDate) : undefined;

    const dateFilters = {
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    };

    const { items, total } = await listTopupRecords({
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
