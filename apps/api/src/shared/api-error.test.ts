import { describe, expect, it, vi } from 'vitest';
import type { Request, Response } from 'express';
import { ApiError, apiErrorHandler } from './api-error.js';

// Response falsa que guarda el status y el body que se mandaron
function respuestaFalsa() {
  const res = {
    headersSent: false,
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(body: unknown) {
      res.body = body;
      return res;
    }
  };
  return res;
}

function manejar(error: unknown) {
  const res = respuestaFalsa();
  apiErrorHandler(error, {} as Request, res as unknown as Response, vi.fn());
  return res;
}

describe('apiErrorHandler', () => {
  it('responde un ApiError con su status, código y mensaje', () => {
    const res = manejar(new ApiError(404, 'NOT_FOUND', 'Evento no encontrado'));

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: 'Evento no encontrado', code: 'NOT_FOUND' });
  });

  it('convierte un registro duplicado de Postgres en 409', () => {
    const res = manejar({ code: '23505' });

    expect(res.statusCode).toBe(409);
    expect(res.body).toMatchObject({ code: 'CONFLICT' });
  });

  it('un error desconocido da 500 sin mostrar el mensaje interno', () => {
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = manejar(new Error('se cayó la base de datos'));

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: 'Error interno del servidor', code: 'INTERNAL_SERVER_ERROR' });
    consola.mockRestore();
  });

  it('si la respuesta ya se envió, se lo pasa a Express', () => {
    const res = respuestaFalsa();
    res.headersSent = true;
    const next = vi.fn();
    const error = new Error('tarde');

    apiErrorHandler(error, {} as Request, res as unknown as Response, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
