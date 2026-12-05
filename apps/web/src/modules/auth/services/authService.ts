import { apiPost } from '../../../shared/api';

export interface RespuestaLogin {
  message: string;
  token: string;
  user: {
    id: number;
    nombre: string;
    email: string;
    rol: string;
    creadoEn?: string;
  };
}

export interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  confirmarContrasena: string;
  aceptaTerminos: boolean;
  role: 'cliente' | 'empresa';
  zona?: string;
  cuit?: number;
  telefono?: number;
}

// El registro devuelve lo mismo que el login: el token y los datos del usuario
export type RespuestaRegistro = RespuestaLogin;

export const iniciarSesionRequest = (email: string, password: string) =>
  apiPost<RespuestaLogin>('/api/auth/login', { email, password });

export const registrarUsuario = (datos: DatosRegistro) =>
  apiPost<RespuestaRegistro>('/api/auth/register', datos);
