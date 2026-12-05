import type { RequestHandler } from 'express';
import { initOrm } from '../config/orm.js';

export const ensureOrm: RequestHandler = async (_req, _res, next) => {
  await initOrm();
  next();
};
