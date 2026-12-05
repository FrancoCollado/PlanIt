import { Request, Response } from 'express';

import {
  listServiciosByUsuario,
  buscarServiciosPorNombre,
  buscarServiciosPorCategoria,
  createServicio,
  updateServicio,
  deleteServicio,
  listServiciosEnRevision,
  aprobarServicio,
  denegarServicio
} from '../services/servicio.service.js';

import type {
  CreateServicioDto,
  UpdateServicioDto
} from '../dtos/servicio.dto.js';


const serializeServicio = (servicio: {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen?: string;
  estado: 'borrador' | 'revision' | 'publicado';
  creadoEn: Date;
  categoria: {
    id: number;
    nombre: string;
  };
  usuario: {
    id: number;
    nombre: string;
    telefono?: number;
    zona?: string;
  };
}) => ({
  id: servicio.id,
  nombre: servicio.nombre,
  descripcion: servicio.descripcion,
  imagen: servicio.imagen,
  estado: servicio.estado,
  creadoEn: servicio.creadoEn,
  categoria: {
    id: servicio.categoria.id,
    nombre: servicio.categoria.nombre
  },
  // Datos de contacto públicos de la empresa dueña del servicio.
  empresa: {
    id: servicio.usuario.id,
    nombre: servicio.usuario.nombre,
    telefono: servicio.usuario.telefono,
    zona: servicio.usuario.zona
  }
});


export const getServicios = async (req: Request, res: Response) => {
  const servicios = await listServiciosByUsuario(Number(req.query.usuarioId));
  res.json({ servicios: servicios.map(serializeServicio) });
};

export const buscarServicios = async (req: Request, res: Response) => {
  const nombre = String(req.query.nombre ?? '').trim();
  const zona = String(req.query.zona ?? '').trim();
  const empresa = String(req.query.empresa ?? '').trim();

  const servicios = await buscarServiciosPorNombre(nombre, zona, empresa);
  res.json({ servicios: servicios.map(serializeServicio) });
};

export const buscarServiciosCategoria = async (req: Request, res: Response) => {
  const servicios = await buscarServiciosPorCategoria(Number(req.params.categoriaId));
  res.json({ servicios: servicios.map(serializeServicio) });
};

export const crearServicio = async (req: Request<{}, {}, CreateServicioDto>, res: Response) => {
  const { nombre, descripcion, imagen, categoriaId, usuarioId, estado } = req.body;

  const servicio = await createServicio({
    nombre,
    descripcion,
    imagen,
    categoriaId: Number(categoriaId),
    usuarioId: Number(usuarioId),
    estado
  });

  res.status(201).json({
    message: 'Servicio creado correctamente',
    servicio: serializeServicio(servicio)
  });
};

export const actualizarServicio = async (
  req: Request<{ id: string }, {}, UpdateServicioDto & { usuarioId: number }>,
  res: Response
) => {
  const { usuarioId, ...data } = req.body;
  const servicio = await updateServicio(Number(req.params.id), Number(usuarioId), data);

  res.json({
    message: 'Servicio actualizado correctamente',
    servicio: serializeServicio(servicio)
  });
};

// requireOwnUserId ya validó que venga un usuarioId correcto (por query o body)
export const borrarServicio = async (req: Request, res: Response) => {
  const usuarioId = Number(req.query.usuarioId ?? req.body?.usuarioId);
  await deleteServicio(Number(req.params.id), usuarioId);
  res.json({ message: 'Servicio eliminado correctamente' });
};

// Lista los servicios que estan en estado "revision", para que el admin los vea
export const getServiciosEnRevision = async (_req: Request, res: Response) => {
  const servicios = await listServiciosEnRevision();
  res.json({ servicios: servicios.map(serializeServicio) });
};

// El admin aprueba un servicio en revision: pasa a "publicado"
export const aprobarServicioAdmin = async (req: Request, res: Response) => {
  const servicio = await aprobarServicio(Number(req.params.id));

  res.json({
    message: 'Servicio aprobado y publicado correctamente',
    servicio: serializeServicio(servicio)
  });
};

// El admin deniega un servicio en revision: se borra directamente
export const denegarServicioAdmin = async (req: Request, res: Response) => {
  await denegarServicio(Number(req.params.id));
  res.json({ message: 'Servicio denegado y eliminado correctamente' });
};
