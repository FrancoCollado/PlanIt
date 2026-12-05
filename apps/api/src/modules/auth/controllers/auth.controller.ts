import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { findUserByCredentials, createUser } from '../services/auth.service.js';
import type { User } from '../../../entities/usuario.js';
import type { LoginDto } from '../dtos/login.dto.js';
import type { RegisterDto } from '../dtos/register.dto.js';

const issueToken = (id: number, rol: string) => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET no está configurado');
  return jwt.sign({ rol }, process.env.JWT_SECRET, { subject: String(id), expiresIn: '12h' });
};

const serializeUser = (user: User) => ({
  id: user.id,
  nombre: user.nombre,
  email: user.email,
  rol: user.rol,
  creadoEn: user.creadoEn
});

export const login = async (req: Request<{}, {}, LoginDto>, res: Response) => {
  const { email, password } = req.body;

  const user = await findUserByCredentials(email, password);

  res.json({
    message: 'Inicio de sesión exitoso',
    token: issueToken(user.id, user.rol),
    user: serializeUser(user)
  });
};

export const register = async (req: Request<{}, {}, RegisterDto>, res: Response) => {
  const { nombre, email, password, role, zona, cuit, telefono } = req.body;

  const user = await createUser(
    nombre,
    email,
    password,
    role,
    role === 'empresa' ? { zona: zona!, cuit: Number(cuit), telefono: Number(telefono) } : undefined
  );

  res.status(201).json({
    message: 'Usuario creado correctamente',
    token: issueToken(user.id, user.rol),
    user: serializeUser(user)
  });
};
