import { getOrm } from '../../../config/orm.js';
import { Categoria } from '../../../entities/categoria.js';
import { Evento } from '../../../entities/evento.js';
import type { CreateCategoriaDto, UpdateCategoriaDto } from '../dtos/categoria.dto.js';
import { ApiError } from '../../../shared/api-error.js';

export const listCategorias = async (includeDraftEvents = false): Promise<Categoria[]> => {
  const em = getOrm().em.fork();

  return em.find(
    Categoria,
    includeDraftEvents ? {} : { evento: { draft: false } },
    { populate: ['evento'], orderBy: { creadoEn: 'DESC' } }
  );
};

const categoriaNoEncontrada = () => new ApiError(404, 'NOT_FOUND', 'Categoría no encontrada');

// Las categorías de eventos en borrador solo las puede ver el administrador
export const getCategoriaById = async (id: number, includeDraftEvents = false): Promise<Categoria> => {
  const em = getOrm().em.fork();

  const categoria = await em.findOne(Categoria, { id }, { populate: ['evento'] });

  if (!categoria || (categoria.evento.draft && !includeDraftEvents)) {
    throw categoriaNoEncontrada();
  }

  return categoria;
};

export const createCategoria = async (data: CreateCategoriaDto): Promise<Categoria> => {
  const em = getOrm().em.fork();

  const evento = await em.findOne(Evento, { id: data.eventoId });

  if (!evento) {
    throw new ApiError(404, 'NOT_FOUND', 'El evento indicado no existe');
  }

  const categoria = em.create(Categoria, {
    nombre: data.nombre,
    descripcion: data.descripcion,
    evento,
    creadoEn: new Date()
  });

  await em.persist(categoria).flush();

  return categoria;
};

export const updateCategoria = async (id: number, data: UpdateCategoriaDto): Promise<Categoria> => {
  const em = getOrm().em.fork();

  const categoria = await em.findOne(Categoria, { id }, { populate: ['evento'] });

  if (!categoria) throw categoriaNoEncontrada();

  if (data.nombre !== undefined) categoria.nombre = data.nombre;
  if (data.descripcion !== undefined) categoria.descripcion = data.descripcion;

  if (data.eventoId !== undefined) {
    const evento = await em.findOne(Evento, { id: data.eventoId });

    if (!evento) {
      throw new ApiError(404, 'NOT_FOUND', 'El evento indicado no existe');
    }

    categoria.evento = evento;
  }

  await em.flush();

  return categoria;
};

export const deleteCategoria = async (id: number): Promise<void> => {
  const em = getOrm().em.fork();

  const categoria = await em.findOne(Categoria, { id });

  if (!categoria) throw categoriaNoEncontrada();

  await em.remove(categoria).flush();
};
