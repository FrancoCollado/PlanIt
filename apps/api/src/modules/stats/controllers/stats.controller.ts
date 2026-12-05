import { Request, Response } from 'express';

import { getAdminStats, getBusinessStats } from '../services/stats.service.js';

export const getAdminDashboardStats = async (_req: Request, res: Response) => {
  res.json(await getAdminStats());
};

export const getBusinessDashboardStats = async (req: Request, res: Response) => {
  res.json(await getBusinessStats(Number(req.query.usuarioId)));
};
