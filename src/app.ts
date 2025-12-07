import './config/env';
import express from 'express';
import cors from 'cors';
import adminOrgClientsRouter from './routes/adminOrgClients';
import adminCampaignReportsRouter from './routes/adminCampaignReports';
import adminTopupsRouter from './routes/adminTopups';
import clientDashboardRouter from './routes/clientDashboard';
import { adminAuthMiddleware } from './middlewares/adminAuth';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/admin/org-clients', adminAuthMiddleware, adminOrgClientsRouter);
app.use('/api/admin/campaign-reports', adminAuthMiddleware, adminCampaignReportsRouter);
app.use('/api/admin/topups', adminAuthMiddleware, adminTopupsRouter);
app.use('/api/client', clientDashboardRouter);

app.use(errorHandler);

export { app };
