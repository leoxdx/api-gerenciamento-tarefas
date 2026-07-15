import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import type { TaskRepository } from '@/types/task-repository';
import type { UserRepository } from '@/types/user-repository';

const statusEnum = z.enum(['pending', 'in_progress', 'done']);
const priorityEnum = z.enum(['low', 'medium', 'high']);

class TasksController {
  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const querySchema = z.object({
        status: statusEnum.optional(),
        priority: priorityEnum.optional(),
        assigned_to: z.coerce.number().int().positive().optional(),
      });

      const { status, priority, assigned_to } = querySchema.parse(request.query);

      const tasks = await knex<TaskRepository>('tasks')
        .select('tasks.*', 'assignee.name as assigned_to_name', 'creator.name as created_by_name')
        .leftJoin('users as assignee', 'assignee.id', 'tasks.assigned_to')
        .innerJoin('users as creator', 'creator.id', 'tasks.created_by')
        .modify((queryBuilder) => {
          if (status) queryBuilder.where('tasks.status', status);
          if (priority) queryBuilder.where('tasks.priority', priority);
          if (assigned_to) queryBuilder.where('tasks.assigned_to', assigned_to);
        })
        .orderBy('tasks.created_at', 'desc');

      return response.json(tasks);
    } catch (error) {
      next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const paramsSchema = z.object({
        id: z.coerce.number().int().positive(),
      });

      const { id } = paramsSchema.parse(request.params);

      const task = await knex<TaskRepository>('tasks').where({ id }).first();

      if (!task) {
        throw new AppError('Task not found', 404);
      }

      return response.json(task);
    } catch (error) {
      next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        title: z.string().trim().min(1),
        description: z.string().trim().min(1).optional(),
        status: statusEnum.optional().default('pending'),
        priority: priorityEnum.optional().default('medium'),
        assigned_to: z.coerce.number().int().positive().optional(),
      });

      const { title, description, status, priority, assigned_to } = bodySchema.parse(
        request.body
      );

      if (assigned_to) {
        const assignee = await knex<UserRepository>('users').where({ id: assigned_to }).first();

        if (!assignee) {
          throw new AppError('Assigned user not found', 404);
        }
      }

      const [id] = await knex<TaskRepository>('tasks').insert({
        title,
        description: description ?? null,
        status,
        priority,
        assigned_to: assigned_to ?? null,
        created_by: request.user!.id,
      });

      const task = await knex<TaskRepository>('tasks').where({ id }).first();

      return response.status(201).json(task);
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const paramsSchema = z.object({
        id: z.coerce.number().int().positive(),
      });

      const bodySchema = z
        .object({
          title: z.string().trim().min(1).optional(),
          description: z.string().trim().min(1).nullable().optional(),
          status: statusEnum.optional(),
          priority: priorityEnum.optional(),
          assigned_to: z.coerce.number().int().positive().nullable().optional(),
        })
        .refine((data) => Object.keys(data).length > 0, {
          message: 'At least one field must be provided',
        });

      const { id } = paramsSchema.parse(request.params);
      const data = bodySchema.parse(request.body);

      const task = await knex<TaskRepository>('tasks').where({ id }).first();

      if (!task) {
        throw new AppError('Task not found', 404);
      }

      if (data.assigned_to) {
        const assignee = await knex<UserRepository>('users')
          .where({ id: data.assigned_to })
          .first();

        if (!assignee) {
          throw new AppError('Assigned user not found', 404);
        }
      }

      await knex<TaskRepository>('tasks')
        .where({ id })
        .update({
          ...data,
          updated_at: knex.fn.now(),
        });

      const updatedTask = await knex<TaskRepository>('tasks').where({ id }).first();

      return response.json(updatedTask);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(request: Request, response: Response, next: NextFunction) {
    try {
      const paramsSchema = z.object({
        id: z.coerce.number().int().positive(),
      });

      const bodySchema = z.object({
        status: statusEnum,
      });

      const { id } = paramsSchema.parse(request.params);
      const { status } = bodySchema.parse(request.body);

      const task = await knex<TaskRepository>('tasks').where({ id }).first();

      if (!task) {
        throw new AppError('Task not found', 404);
      }

      await knex<TaskRepository>('tasks')
        .where({ id })
        .update({ status, updated_at: knex.fn.now() });

      const updatedTask = await knex<TaskRepository>('tasks').where({ id }).first();

      return response.json(updatedTask);
    } catch (error) {
      next(error);
    }
  }

  async remove(request: Request, response: Response, next: NextFunction) {
    try {
      const paramsSchema = z.object({
        id: z.coerce.number().int().positive(),
      });

      const { id } = paramsSchema.parse(request.params);

      const task = await knex<TaskRepository>('tasks').where({ id }).first();

      if (!task) {
        throw new AppError('Task not found', 404);
      }

      await knex<TaskRepository>('tasks').where({ id }).delete();

      return response.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export { TasksController };
