import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { createOrgClient, listOrgClients } from '../services/orgClientsService';

const router = Router();

const createOrgClientSchema = z.object({
  code: z.string().min(1, 'code is required'),
  name: z.string().min(1, 'name is required'),
});

const listOrgClientQuerySchema = z
  .object({
    search: z.string().optional(),
    isActive: z.enum(['true', 'false']).optional(),
  })
  .transform((value) => ({
    search: value.search,
    isActive: value.isActive === undefined ? undefined : value.isActive === 'true',
  }));

/**
 * POST /api/admin/org-clients
 * curl -X POST http://localhost:3000/api/admin/org-clients \\
 *   -H "Authorization: Bearer <ADMIN_TOKEN>" \\
 *   -H "Content-Type: application/json" \\
 *   -d '{"code":"alpha-demo","name":"Alpha Demo"}'
 */
router.post('/', async (req, res, next) => {
  try {
    const payload = createOrgClientSchema.parse(req.body);
    const created = await createOrgClient(payload);
    return res.status(201).json(created);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return res.status(409).json({ message: 'OrgClient code already exists' });
    }
    return next(error);
  }
});

/**
 * GET /api/admin/org-clients?search=&isActive=true
 * curl "http://localhost:3000/api/admin/org-clients?search=den&isActive=true" \\
 *   -H "Authorization: Bearer <ADMIN_TOKEN>"
 */
router.get('/', async (req, res, next) => {
  try {
    const parsed = listOrgClientQuerySchema.parse(req.query as Record<string, string>);
    const filters: { search?: string; isActive?: boolean } = {};
    if (parsed.search) {
      filters.search = parsed.search;
    }
    if (typeof parsed.isActive === 'boolean') {
      filters.isActive = parsed.isActive;
    }

    const items = await listOrgClients(filters);
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

export default router;
