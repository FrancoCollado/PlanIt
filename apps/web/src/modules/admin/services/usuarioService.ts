import { apiGet, apiPatch } from '../../../shared/api';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  zona?: string;
  cuit?: number;
  telefono?: number;
  activo: boolean;
  creadoEn?: string;
}

export const listUsuariosRequest = async (rol: string | undefined, token: string): Promise<Usuario[]> => {
  const query = rol ? `?rol=${encodeURIComponent(rol)}` : '';
  const data = await apiGet<{ usuarios: Usuario[] }>(`/api/usuarios${query}`, token);
  return data.usuarios;
};

export const setUsuarioActivoRequest = async (id: number, activo: boolean, token: string): Promise<Usuario> => {
  const data = await apiPatch<{ usuario: Usuario }>(`/api/usuarios/${id}/activo`, { activo }, token);
  return data.usuario;
};
