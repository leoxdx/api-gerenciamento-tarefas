import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import type { UserRepository } from '@/types/user-repository';

class UsersController {
  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const users = await knex<UserRepository>('users')
        .select('id', 'name', 'email', 'created_at')
        .orderBy('name');

      return response.json(users);
    } catch (error) {
      next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        name: z.string().trim().min(1),
        email: z.string().trim().email(),
        password: z.string().min(6),
      });

      const { name, email, password } = bodySchema.parse(request.body);

      const userAlreadyExists = await knex<UserRepository>('users').where({ email }).first();

      if (userAlreadyExists) {
        throw new AppError('This e-mail is already in use', 409);
      }

      const password_hash = await bcrypt.hash(password, 8);

      const [id] = await knex<UserRepository>('users').insert({
        name,
        email,
        password_hash,
      });

      const user = await knex<UserRepository>('users')
        .select('id', 'name', 'email', 'created_at')
        .where({ id })
        .first();

      return response.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }
}

export { UsersController };
