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

export const listCategoriasRequest = async (): Promise<Categoria[]> => {
  const data = await apiGet<{ categorias: Categoria[] }>('/api/categorias');
  return data.categorias;
};

export const createCategoriaRequest = async (payload: CategoriaPayload): Promise<Categoria> => {
  const data = await apiPost<{ categoria: Categoria }>('/api/categorias', payload);
  return data.categoria;
};

export const updateCategoriaRequest = async (id: number, payload: Partial<CategoriaPayload>): Promise<Categoria> => {
  const data = await apiPut<{ categoria: Categoria }>(`/api/categorias/${id}`, payload);
  return data.categoria;
};

export const deleteCategoriaRequest = (id: number) => apiDelete(`/api/categorias/${id}`);

export const getCategoriaRequest = async (id: number): Promise<Categoria> => {
  const data = await apiGet<{ categoria: Categoria }>(`/api/categorias/${id}`);
  return data.categoria;
};
