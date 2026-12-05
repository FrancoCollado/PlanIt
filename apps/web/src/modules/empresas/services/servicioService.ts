import { apiDelete, apiGet, apiPost, apiPut } from '../../../shared/api';

export type EstadoServicio = 'borrador' | 'revision' | 'publicado';

export interface Servicio {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen?: string;
  estado: EstadoServicio;
  creadoEn?: string;
  categoria: {
    id: number;
    nombre: string;
  };
}

export interface ServicioPayload {
  nombre: string;
  descripcion?: string;
  imagen?: string;
  categoriaId: number;
  estado?: 'borrador' | 'revision';
}

export const listServiciosRequest = async (usuarioId: number, token: string): Promise<Servicio[]> => {
  const data = await apiGet<{ servicios: Servicio[] }>(`/api/servicios?usuarioId=${usuarioId}`, token);
  return data.servicios;
};

export const createServicioRequest = async (usuarioId: number, payload: ServicioPayload, token: string): Promise<Servicio> => {
  const data = await apiPost<{ servicio: Servicio }>('/api/servicios', { ...payload, usuarioId }, token);
  return data.servicio;
};

export const updateServicioRequest = async (
  id: number,
  usuarioId: number,
  payload: Partial<ServicioPayload>,
  token: string
): Promise<Servicio> => {
  const data = await apiPut<{ servicio: Servicio }>(`/api/servicios/${id}`, { ...payload, usuarioId }, token);
  return data.servicio;
};

export const deleteServicioRequest = (id: number, usuarioId: number, token: string) =>
  apiDelete(`/api/servicios/${id}?usuarioId=${usuarioId}`, token);
