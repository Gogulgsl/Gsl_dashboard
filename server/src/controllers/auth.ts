import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as authService from '../services/auth.js';

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = loginSchema.parse(req.body);
    const token = await authService.authenticate(username, password);

    if (!token) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    res.json({ token });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Username and password required' });
      return;
    }
    next(err);
  }
}

export async function me(req: Request, res: Response) {
  res.json({ user: req.user });
}
