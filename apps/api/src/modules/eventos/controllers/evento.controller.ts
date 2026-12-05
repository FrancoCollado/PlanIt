import { Request, Response } from 'express';

import {
  listEventos,
  getEventoById,
  createEvento,
  updateEvento,
  deleteEvento
} from '../services/evento.service.js';
import type { CreateEventoDto, UpdateEventoDto } from '../dtos/evento.dto.js';
import { obtenerAuth } from '../../../middlewares/authorization.js';

const esAdmin = (req: Request) => obtenerAuth(req)?.role === 'administrador';

export const getEventos = async (req: Request, res: Response) => {
  const eventos = await listEventos(esAdmin(req));
  res.json({ eventos });
};

export const getEvento = async (req: Request, res: Response) => {
  const evento = await getEventoById(Number(req.params.id), esAdmin(req));
  res.json({ evento });
};

export const crearEvento = async (req: Request<{}, {}, CreateEventoDto>, res: Response) => {
  const { nombre, descripcion, imagen, draft } = req.body;
  const evento = await createEvento({ nombre, descripcion, imagen, draft });
  res.status(201).json({ message: 'Evento creado correctamente', evento });
};

export const actualizarEvento = async (req: Request<{ id: string }, {}, UpdateEventoDto>, res: Response) => {
  const evento = await updateEvento(Number(req.params.id), req.body);
  res.json({ message: 'Evento actualizado correctamente', evento });
};

export const borrarEvento = async (req: Request, res: Response) => {
  await deleteEvento(Number(req.params.id));
  res.json({ message: 'Evento eliminado correctamente' });
};
