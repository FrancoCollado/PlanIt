import { getOrm } from '../../../config/orm.js';
import { Evento } from '../../../entities/evento.js';
import type { CreateEventoDto, UpdateEventoDto } from '../dtos/evento.dto.js';
import { ApiError } from '../../../shared/api-error.js';

const eventoNoEncontrado = () => new ApiError(404, 'NOT_FOUND', 'Evento no encontrado');

export const listEventos = async (includeDraft = false): Promise<Evento[]> => {
  const em = getOrm().em.fork();

  return em.find(Evento, includeDraft ? {} : { draft: false }, { orderBy: { creadoEn: 'DESC' } });
};

// Los eventos en borrador solo los puede ver el administrador
export const getEventoById = async (id: number, includeDraft = false): Promise<Evento> => {
  const em = getOrm().em.fork();

  const evento = await em.findOne(Evento, { id });

  if (!evento || (evento.draft && !includeDraft)) throw eventoNoEncontrado();

  return evento;
};

export const createEvento = async (data: CreateEventoDto): Promise<Evento> => {
  const em = getOrm().em.fork();

  const evento = em.create(Evento, {
    nombre: data.nombre,
    descripcion: data.descripcion,
    imagen: data.imagen,
    draft: data.draft ?? true,
    creadoEn: new Date()
  });

  await em.persist(evento).flush();

  return evento;
};

export const updateEvento = async (id: number, data: UpdateEventoDto): Promise<Evento> => {
  const em = getOrm().em.fork();

  const evento = await em.findOne(Evento, { id });

  if (!evento) throw eventoNoEncontrado();

  if (data.nombre !== undefined) evento.nombre = data.nombre;
  if (data.descripcion !== undefined) evento.descripcion = data.descripcion;
  if (data.imagen !== undefined) evento.imagen = data.imagen;
  if (data.draft !== undefined) evento.draft = data.draft;

  await em.flush();

  return evento;
};

export const deleteEvento = async (id: number): Promise<void> => {
  const em = getOrm().em.fork();

  const evento = await em.findOne(Evento, { id });

  if (!evento) throw eventoNoEncontrado();

  await em.remove(evento).flush();
};
