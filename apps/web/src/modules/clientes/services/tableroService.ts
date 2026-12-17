import type { Servicio } from './servicioService';
import { apiDelete, apiGet, apiPost, apiPut } from '../../../shared/api';

export interface Tablero {
  id: number;
  nombre: string;
  evento: { id: number; nombre: string } | null;
  fechaCreacion: string;
  servicios: Servicio[];
}

export async function listTableros(): Promise<Tablero[]> {
  const data = await apiGet<{ tableros: Tablero[] }>('/api/tableros');
  return data.tableros;
}

export async function createTablero(nombre: string, eventoId: number): Promise<Tablero> {
  const data = await apiPost<{ tablero: Tablero }>('/api/tableros', { nombre, eventoId });
  return data.tablero;
}

export async function updateTablero(id: number, nombre: string, eventoId: number): Promise<Tablero> {
  const data = await apiPut<{ tablero: Tablero }>(`/api/tableros/${id}`, { nombre, eventoId });
  return data.tablero;
}

export async function deleteTablero(id: number): Promise<void> {
  await apiDelete(`/api/tableros/${id}`);
}

export async function addServicio(id: number, servicioId: number): Promise<void> {
  await apiPost(`/api/tableros/${id}/servicios`, { servicioId });
}

export async function removeServicio(id: number, servicioId: number): Promise<void> {
  await apiDelete(`/api/tableros/${id}/servicios/${servicioId}`);
}
