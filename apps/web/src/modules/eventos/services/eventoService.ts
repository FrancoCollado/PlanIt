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

export const listEventosRequest = async (): Promise<Evento[]> => {
  const data = await apiGet<{ eventos: Evento[] }>('/api/eventos');
  return data.eventos;
};

export const createEventoRequest = async (payload: EventoPayload): Promise<Evento> => {
  const data = await apiPost<{ evento: Evento }>('/api/eventos', payload);
  return data.evento;
};

export const updateEventoRequest = async (id: number, payload: Partial<EventoPayload>): Promise<Evento> => {
  const data = await apiPut<{ evento: Evento }>(`/api/eventos/${id}`, payload);
  return data.evento;
};

export const deleteEventoRequest = (id: number) => apiDelete(`/api/eventos/${id}`);

export const getEventoRequest = async (id: number): Promise<Evento> => {
  const data = await apiGet<{ evento: Evento }>(`/api/eventos/${id}`);
  return data.evento;
};
