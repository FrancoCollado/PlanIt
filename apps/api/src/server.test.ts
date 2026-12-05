import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from './server.js';

// vi.mock se aplica antes de los imports, así que server.js ya usa el ORM falso.
// Reemplazamos el ORM por uno falso para no necesitar la base de datos.
// Solo existe el usuario 1 (cliente activo); cualquier otra búsqueda no encuentra nada.
vi.mock('./config/orm.js', () => {
  const em = {
    findOne: async (_entity: unknown, where: { id?: number }) =>
      where.id === 1 ? { id: 1, rol: 'cliente', activo: true } : null,
    find: async () => []
  };
  return {
    initOrm: async () => undefined,
    getOrm: () => ({ em: { fork: () => em } })
  };
});

const tokenDe = (id: number, rol: string) =>
  jwt.sign({ rol }, process.env.JWT_SECRET!, { subject: String(id) });

const tokenCliente = tokenDe(1, 'cliente');

describe('API', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('sirve la documentación de Swagger', async () => {
    const json = await request(app).get('/api/docs.json');
    expect(json.status).toBe(200);
    expect(json.body.openapi).toBe('3.0.3');

    const pagina = await request(app).get('/api/docs/');
    expect(pagina.status).toBe(200);
    expect(pagina.text).toContain('swagger-ui');
  });

  it('una ruta que no existe devuelve 404', async () => {
    const res = await request(app).get('/api/no-existe');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('el login con datos inválidos devuelve 400 con los campos con error', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'no-es-un-email' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.details.fields.length).toBeGreaterThan(0);
  });

  it('un JSON mal formado devuelve 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{ esto no es json');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
  });

  it('el login con credenciales incorrectas devuelve 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nadie@planit.com', password: '123456' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Credenciales inválidas');
  });

  it('sin token no deja entrar a una ruta protegida', async () => {
    const res = await request(app).get('/api/eventos');

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('UNAUTHENTICATED');
  });

  it('con un token inválido devuelve 401', async () => {
    const res = await request(app).get('/api/eventos').set('Authorization', 'Bearer token-falso');

    expect(res.status).toBe(401);
  });

  it('un cliente no puede crear eventos', async () => {
    const res = await request(app)
      .post('/api/eventos')
      .set('Authorization', `Bearer ${tokenCliente}`)
      .send({ nombre: 'Casamiento' });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });

  it('un cliente con token válido puede listar los eventos', async () => {
    const res = await request(app).get('/api/eventos').set('Authorization', `Bearer ${tokenCliente}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ eventos: [] });
  });

  it('si el usuario del token ya no existe o está inactivo devuelve 403', async () => {
    const res = await request(app).get('/api/eventos').set('Authorization', `Bearer ${tokenDe(99, 'cliente')}`);

    expect(res.status).toBe(403);
  });

  it('el error que lanza un service llega al handler central (tablero inexistente)', async () => {
    const res = await request(app).get('/api/tableros/999').set('Authorization', `Bearer ${tokenCliente}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Tablero no encontrado', code: 'NOT_FOUND' });
  });

  it('un id que no es número devuelve 400', async () => {
    const res = await request(app).get('/api/tableros/abc').set('Authorization', `Bearer ${tokenCliente}`);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});
