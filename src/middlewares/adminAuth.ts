import '../config/env';
import { NextFunction, Request, Response } from 'express';

const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? 'super-secret-admin-token';

export function adminAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing admin token' });
  }

  const token = authHeader.split(' ')[1];
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ message: 'Invalid admin token' });
  }

  return next();
}
