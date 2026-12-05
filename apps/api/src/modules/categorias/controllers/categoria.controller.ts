import { Request, Response } from 'express';

import {
  listCategorias,
  getCategoriaById,
  createCategoria,
  updateCategoria,
  deleteCategoria
} from '../services/categoria.service.js';
import type { Categoria } from '../../../entities/categoria.js';
import type { CreateCategoriaDto, UpdateCategoriaDto } from '../dtos/categoria.dto.js';
import { obtenerAuth } from '../../../middlewares/authorization.js';

const serializeCategoria = (categoria: Categoria) => ({
  id: categoria.id,
  nombre: categoria.nombre,
  descripcion: categoria.descripcion,
  creadoEn: categoria.creadoEn,
  evento: {
    id: categoria.evento.id,
    nombre: categoria.evento.nombre
  }
});

const esAdmin = (req: Request) => obtenerAuth(req)?.role === 'administrador';

export const getCategorias = async (req: Request, res: Response) => {
  const categorias = await listCategorias(esAdmin(req));
  res.json({ categorias: categorias.map(serializeCategoria) });
};

export const getCategoria = async (req: Request, res: Response) => {
  const categoria = await getCategoriaById(Number(req.params.id), esAdmin(req));
  res.json({ categoria: serializeCategoria(categoria) });
};

export const crearCategoria = async (req: Request<{}, {}, CreateCategoriaDto>, res: Response) => {
  const { nombre, descripcion, eventoId } = req.body;
  const categoria = await createCategoria({ nombre, descripcion, eventoId: Number(eventoId) });
  res.status(201).json({ message: 'Categoría creada correctamente', categoria: serializeCategoria(categoria) });
};

export const actualizarCategoria = async (req: Request<{ id: string }, {}, UpdateCategoriaDto>, res: Response) => {
  const categoria = await updateCategoria(Number(req.params.id), req.body);
  res.json({ message: 'Categoría actualizada correctamente', categoria: serializeCategoria(categoria) });
};

export const borrarCategoria = async (req: Request, res: Response) => {
  await deleteCategoria(Number(req.params.id));
  res.json({ message: 'Categoría eliminada correctamente' });
};
