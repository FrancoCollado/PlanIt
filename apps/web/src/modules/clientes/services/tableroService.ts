import type { Servicio } from './servicioService';
import { apiDelete, apiGet, apiPost, apiPut } from '../../../shared/api';

export interface Tablero {
  id: number;
  nombre: string;
  evento: { id: number; nombre: string } | null;
  fechaCreacion: string;
  servicios: Servicio[];
}

export async function listTableros(token: string): Promise<Tablero[]> {
  const data = await apiGet<{ tableros: Tablero[] }>('/api/tableros', token);
  return data.tableros;
}

export async function createTablero(token: string, nombre: string, eventoId: number): Promise<Tablero> {
  const data = await apiPost<{ tablero: Tablero }>('/api/tableros', { nombre, eventoId }, token);
  return data.tablero;
}

export async function updateTablero(token: string, id: number, nombre: string, eventoId: number): Promise<Tablero> {
  const data = await apiPut<{ tablero: Tablero }>(`/api/tableros/${id}`, { nombre, eventoId }, token);
  return data.tablero;
}

export async function deleteTablero(token: string, id: number): Promise<void> {
  await apiDelete(`/api/tableros/${id}`, token);
}

export async function addServicio(token: string, id: number, servicioId: number): Promise<void> {
  await apiPost(`/api/tableros/${id}/servicios`, { servicioId }, token);
}

export async function removeServicio(token: string, id: number, servicioId: number): Promise<void> {
  await apiDelete(`/api/tableros/${id}/servicios/${servicioId}`, token);
}
