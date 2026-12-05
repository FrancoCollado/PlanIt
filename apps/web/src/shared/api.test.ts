import { afterEach, describe, expect, it, vi } from 'vitest';
import { mensajeDeError, mensajeDesdeCuerpo, ApiError, apiGet, apiPost } from './api';

describe('mensajeDesdeCuerpo', () => {
  it('usa el error del servidor cuando viene en el cuerpo', () => {
    expect(mensajeDesdeCuerpo({ error: 'Categoria en uso' }, 'fallback')).toBe('Categoria en uso');
  });

  it('usa el fallback si el cuerpo no trae un error util', () => {
    expect(mensajeDesdeCuerpo(null, 'fallback')).toBe('fallback');
    expect(mensajeDesdeCuerpo({ error: '   ' }, 'fallback')).toBe('fallback');
    expect(mensajeDesdeCuerpo('no json', 'fallback')).toBe('fallback');
  });
});

describe('mensajeDeError', () => {
  it('muestra el mensaje de ApiError y si no, el fallback', () => {
    expect(mensajeDeError(new ApiError('No se pudo conectar con el servidor', 0), 'fallback'))
      .toBe('No se pudo conectar con el servidor');
    expect(mensajeDeError('otra cosa', 'fallback')).toBe('fallback');
  });
});

describe('apiGet / apiPost', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('apiPost manda el método, el token y el body en JSON', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 201 }));
    vi.stubGlobal('fetch', fetchFalso);

    const data = await apiPost<{ ok: boolean }>('/api/tableros', { nombre: 'Boda' }, 'mi-token');

    expect(data).toEqual({ ok: true });
    const [, opciones] = fetchFalso.mock.calls[0];
    expect(opciones.method).toBe('POST');
    expect(opciones.headers).toEqual({ Authorization: 'Bearer mi-token', 'Content-Type': 'application/json' });
    expect(opciones.body).toBe(JSON.stringify({ nombre: 'Boda' }));
  });

  it('si el servidor responde con error tira un ApiError con su mensaje y status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Tablero no encontrado' }), { status: 404 })
    ));

    await expect(apiGet('/api/tableros/9', 'mi-token')).rejects.toMatchObject({
      message: 'Tablero no encontrado',
      status: 404
    });
  });

  it('si no hay conexión tira un ApiError con status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiGet('/api/eventos')).rejects.toMatchObject({ status: 0 });
  });
});
