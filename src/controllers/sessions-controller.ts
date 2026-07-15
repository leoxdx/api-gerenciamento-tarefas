import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import authConfig from '@/config/auth';
import type { UserRepository } from '@/types/user-repository';

class SessionsController {
  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        email: z.string().trim().email(),
        password: z.string().min(1),
      });

      const { email, password } = bodySchema.parse(request.body);

      const user = await knex<UserRepository>('users').where({ email }).first();

      if (!user) {
        throw new AppError('Invalid e-mail or password', 401);
      }

      const passwordMatched = await bcrypt.compare(password, user.password_hash);

      if (!passwordMatched) {
        throw new AppError('Invalid e-mail or password', 401);
      }

      const token = jwt.sign({}, authConfig.jwt.secret, {
        subject: String(user.id),
        expiresIn: authConfig.jwt.expiresIn,
      } as jwt.SignOptions);

      return response.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        token,
      });
    } catch (error) {
      next(error);
    }
  }
}

export { SessionsController };
