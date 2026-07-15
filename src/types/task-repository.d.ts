import 'knex/types/tables';

export type TaskStatus = 'pending' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskRepository = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: number | null;
  created_by: number;
  created_at: string;
  updated_at: string;
};

declare module 'knex/types/tables' {
  export interface Tables {
    tasks: TaskRepository;
  }
}
