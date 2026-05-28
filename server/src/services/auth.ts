import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/knex.js';

const JWT_SECRET = process.env.JWT_SECRET || 'gsl-yp-dashboard-secret-2025';
const JWT_EXPIRY = '24h';

export interface AuthPayload {
  userId: number;
  username: string;
  role: string;
}

export async function authenticate(username: string, password: string): Promise<string | null> {
  const user = await db('users').where({ username }).first();
  if (!user) return null;

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return null;

  const token = jwt.sign(
    { userId: user.id, username: user.username, role: user.role } as AuthPayload,
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY },
  );

  return token;
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}
