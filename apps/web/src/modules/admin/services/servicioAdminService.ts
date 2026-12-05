import { apiGet, apiPost } from '../../../shared/api';

export interface ServicioRevision {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen?: string;
  estado: 'borrador' | 'revision' | 'publicado';
  creadoEn?: string;
  categoria: {
    id: number;
    nombre: string;
  };
  empresa: {
    id: number;
    nombre: string;
    telefono?: number;
    zona?: string;
  };
}

export const listServiciosRevisionRequest = async (token: string): Promise<ServicioRevision[]> => {
  const data = await apiGet<{ servicios: ServicioRevision[] }>('/api/servicios/admin/revision', token);
  return data.servicios;
};

export const aprobarServicioRequest = async (id: number, token: string): Promise<ServicioRevision> => {
  const data = await apiPost<{ servicio: ServicioRevision }>(`/api/servicios/admin/${id}/aprobar`, undefined, token);
  return data.servicio;
};

export const denegarServicioRequest = (id: number, token: string) =>
  apiPost(`/api/servicios/admin/${id}/denegar`, undefined, token);
