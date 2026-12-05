import { apiDelete, apiGet, apiPost, apiPut } from '../../../shared/api';

export interface Evento {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen?: string;
  draft: boolean;
  creadoEn?: string;
}

export interface EventoPayload {
  nombre: string;
  descripcion?: string;
  imagen?: string;
  draft?: boolean;
}

export const listEventosRequest = async (token: string): Promise<Evento[]> => {
  const data = await apiGet<{ eventos: Evento[] }>('/api/eventos', token);
  return data.eventos;
};

export const createEventoRequest = async (payload: EventoPayload, token: string): Promise<Evento> => {
  const data = await apiPost<{ evento: Evento }>('/api/eventos', payload, token);
  return data.evento;
};

export const updateEventoRequest = async (id: number, payload: Partial<EventoPayload>, token: string): Promise<Evento> => {
  const data = await apiPut<{ evento: Evento }>(`/api/eventos/${id}`, payload, token);
  return data.evento;
};

export const deleteEventoRequest = (id: number, token: string) => apiDelete(`/api/eventos/${id}`, token);

export const getEventoRequest = async (id: number, token: string): Promise<Evento> => {
  const data = await apiGet<{ evento: Evento }>(`/api/eventos/${id}`, token);
  return data.evento;
};
