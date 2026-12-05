import type { Request, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { getOrm } from '../config/orm.js';
import { User } from '../entities/usuario.js';
import { ApiError } from '../shared/api-error.js';

export type AccessRole = User['rol'];

type Auth = { userId: number; role: AccessRole };

// Como ya no ampliamos el tipo Request de Express, leemos/escribimos
// req.auth con un casteo a any en estas dos funciones.
export function obtenerAuth(req: Request): Auth | undefined {
  return (req as any).auth;
}

function guardarAuth(req: Request, auth: Auth) {
  (req as any).auth = auth;
}

const accessRoles: AccessRole[] = ['cliente', 'empresa', 'administrador'];

const sesionInvalida = () => new ApiError(401, 'UNAUTHENTICATED', 'La sesión no es válida');

export const authenticate: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Iniciá sesión para acceder a este recurso');
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET no está configurado');
  }

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    throw new ApiError(401, 'UNAUTHENTICATED', 'La sesión expiró o no es válida');
  }

  // El token viene mal formado (no es el objeto que esperamos)
  if (typeof payload === 'string') throw sesionInvalida();

  // El id de usuario tiene que ser un número entero positivo
  const idComoTexto = payload.sub;
  if (typeof idComoTexto !== 'string' || !/^\d+$/.test(idComoTexto)) throw sesionInvalida();

  const idUsuario = Number(idComoTexto);
  if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) throw sesionInvalida();

  // El rol que viene en el token tiene que ser uno de los roles válidos
  const rolDelToken = payload.rol as AccessRole;
  if (!accessRoles.includes(rolDelToken)) throw sesionInvalida();

  guardarAuth(req, { userId: idUsuario, role: rolDelToken });
  next();
};

// Devuelve un middleware que solo deja pasar a los roles indicados.
// Por ejemplo: requireRoles('administrador') o requireRoles('cliente', 'empresa')
export function requireRoles(...allowedRoles: AccessRole[]): RequestHandler {
  return (req, _res, next) => {
    const auth = obtenerAuth(req);
    if (!auth) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Iniciá sesión para acceder a este recurso');
    }
    if (!allowedRoles.includes(auth.role)) {
      throw new ApiError(403, 'FORBIDDEN', 'No tenés permisos para realizar esta operación');
    }
    next();
  };
}

export const requireOwnUserId: RequestHandler = (req, _res, next) => {
  const suppliedId = req.query.usuarioId ?? req.body?.usuarioId;
  const userId = Number(suppliedId);

  if (!suppliedId || !Number.isSafeInteger(userId) || userId <= 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'El usuario indicado debe ser un ID entero positivo');
  }
  if (userId !== obtenerAuth(req)?.userId) {
    throw new ApiError(403, 'FORBIDDEN', 'No podés acceder a los datos de otro usuario');
  }
  next();
};

export const ensureActiveUser: RequestHandler = async (req, _res, next) => {
  const auth = obtenerAuth(req);
  const user = await getOrm().em.fork().findOne(User, { id: auth?.userId });
  if (!user || !user.activo || user.rol !== auth?.role) {
    throw new ApiError(403, 'FORBIDDEN', 'La cuenta está inactiva o sus permisos cambiaron');
  }
  next();
};
