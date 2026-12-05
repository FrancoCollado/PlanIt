import { API_URL } from '../config/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function mensajeDeError(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }

  return fallback;
}

export function mensajeDesdeCuerpo(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === 'object' &&
    'error' in data &&
    typeof data.error === 'string' &&
    data.error.trim() !== ''
  ) {
    return data.error;
  }

  return fallback;
}

async function leerCuerpo(response: Response): Promise<unknown> {
  const texto = await response.text();
  if (texto.trim() === '') return undefined;

  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return undefined;
  }
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// Hace la petición al backend y devuelve el JSON de la respuesta.
// Si el backend responde con error, tira un ApiError con el mensaje que mandó.
async function request<T>(metodo: Metodo, path: string, token?: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: metodo,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor', 0);
  }

  const data = await leerCuerpo(response);

  if (!response.ok) {
    throw new ApiError(mensajeDesdeCuerpo(data, 'Ocurrió un error al comunicarse con el servidor'), response.status);
  }

  return data as T;
}

export const apiGet = <T>(path: string, token?: string) => request<T>('GET', path, token);

export const apiPost = <T = void>(path: string, body?: unknown, token?: string) => request<T>('POST', path, token, body);

export const apiPut = <T = void>(path: string, body: unknown, token: string) => request<T>('PUT', path, token, body);

export const apiPatch = <T = void>(path: string, body: unknown, token: string) => request<T>('PATCH', path, token, body);

export const apiDelete = (path: string, token: string) => request<void>('DELETE', path, token);
