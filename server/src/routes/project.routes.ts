import { Router } from 'express';
import {
  createProjectController,
  deleteProjectController,
  getProjectByIdController,
  getProjectsController,
  getProjectStatsController,
  updateProjectController,
} from '../controllers/project.controller';
import { requireAuth } from '../middleware/auth.middleware';

const projectRouter = Router();

// Every project endpoint requires authentication
projectRouter.use(requireAuth);

// Register /stats BEFORE /:id so "stats" is never treated as an ObjectId
projectRouter.get('/stats', getProjectStatsController);

projectRouter.post('/', createProjectController);
projectRouter.get('/', getProjectsController);
projectRouter.get('/:id', getProjectByIdController);
projectRouter.put('/:id', updateProjectController);
projectRouter.delete('/:id', deleteProjectController);

export { projectRouter };
