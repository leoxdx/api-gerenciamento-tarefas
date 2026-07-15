import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '@/utils/AppError';
import authConfig from '@/config/auth';

interface TokenPayload {
  sub: string;
}

export function ensureAuthenticated(request: Request, response: Response, next: NextFunction) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppError('JWT token is missing', 401);
  }

  const [, token] = authHeader.split(' ');

  try {
    const { sub } = jwt.verify(token, authConfig.jwt.secret) as TokenPayload;
    request.user = { id: Number(sub) };
    return next();
  } catch {
    throw new AppError('Invalid JWT token', 401);
  }
}
