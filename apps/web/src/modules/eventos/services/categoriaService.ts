import { apiDelete, apiGet, apiPost, apiPut } from '../../../shared/api';

export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
  creadoEn?: string;
  evento: {
    id: number;
    nombre: string;
  };
}

export interface CategoriaPayload {
  nombre: string;
  descripcion?: string;
  eventoId: number;
}

export const listCategoriasRequest = async (token: string): Promise<Categoria[]> => {
  const data = await apiGet<{ categorias: Categoria[] }>('/api/categorias', token);
  return data.categorias;
};

export const createCategoriaRequest = async (payload: CategoriaPayload, token: string): Promise<Categoria> => {
  const data = await apiPost<{ categoria: Categoria }>('/api/categorias', payload, token);
  return data.categoria;
};

export const updateCategoriaRequest = async (id: number, payload: Partial<CategoriaPayload>, token: string): Promise<Categoria> => {
  const data = await apiPut<{ categoria: Categoria }>(`/api/categorias/${id}`, payload, token);
  return data.categoria;
};

export const deleteCategoriaRequest = (id: number, token: string) => apiDelete(`/api/categorias/${id}`, token);

export const getCategoriaRequest = async (id: number, token: string): Promise<Categoria> => {
  const data = await apiGet<{ categoria: Categoria }>(`/api/categorias/${id}`, token);
  return data.categoria;
};
