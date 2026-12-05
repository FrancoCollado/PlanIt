import { Request, Response } from 'express';

import {
  serializeTablero,
  listTableros,
  getTableroById,
  createTablero,
  updateTablero,
  deleteTablero,
  addServicioToTablero,
  removeServicioFromTablero
} from '../services/tablero.service.js';
import type { CreateTableroDto, UpdateTableroDto, AddServicioToTableroDto } from '../dtos/tablero.dto.js';
import { obtenerAuth } from '../../../middlewares/authorization.js';

// Las rutas de tableros siempre pasan por authenticate, así que el auth existe
const clienteId = (req: Request) => obtenerAuth(req)!.userId;

export const getTableros = async (req: Request, res: Response) => {
  const resultados = await listTableros(clienteId(req));
  res.json({ tableros: resultados.map(({ tablero, guardados }) => serializeTablero(tablero, guardados)) });
};

export const crearTablero = async (req: Request<{}, {}, CreateTableroDto>, res: Response) => {
  const tablero = await createTablero(clienteId(req), req.body);
  res.status(201).json({ tablero: serializeTablero(tablero) });
};

export const getTablero = async (req: Request, res: Response) => {
  const { tablero, guardados } = await getTableroById(Number(req.params.id), clienteId(req));
  res.json({ tablero: serializeTablero(tablero, guardados) });
};

export const actualizarTablero = async (req: Request<{ id: string }, {}, UpdateTableroDto>, res: Response) => {
  const { tablero, guardados } = await updateTablero(Number(req.params.id), clienteId(req), req.body);
  res.json({ tablero: serializeTablero(tablero, guardados) });
};

export const borrarTablero = async (req: Request, res: Response) => {
  await deleteTablero(Number(req.params.id), clienteId(req));
  res.status(204).end();
};

export const agregarServicioATablero = async (req: Request<{ id: string }, {}, AddServicioToTableroDto>, res: Response) => {
  await addServicioToTablero(Number(req.params.id), clienteId(req), req.body.servicioId);
  res.status(201).json({ message: 'Servicio agregado al tablero' });
};

export const quitarServicioDeTablero = async (req: Request, res: Response) => {
  await removeServicioFromTablero(Number(req.params.id), clienteId(req), Number(req.params.servicioId));
  res.status(204).end();
};
