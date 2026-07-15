import { Router } from 'express';
import { TasksController } from '@/controllers/tasks-controller';
import { ensureAuthenticated } from '@/middlewares/ensure-authenticated';

const tasksRoutes = Router();
const tasksController = new TasksController();

tasksRoutes.use(ensureAuthenticated);

tasksRoutes.get('/', tasksController.list);
tasksRoutes.get('/:id', tasksController.show);
tasksRoutes.post('/', tasksController.create);
tasksRoutes.put('/:id', tasksController.update);
tasksRoutes.patch('/:id/status', tasksController.updateStatus);
tasksRoutes.delete('/:id', tasksController.remove);

export { tasksRoutes };
