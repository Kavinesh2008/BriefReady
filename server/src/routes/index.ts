import { Router } from 'express';
import { analysisRouter } from './analysis.routes';
import { authRouter } from './auth.routes';
import { healthRouter } from './health.routes';
import { projectRouter } from './project.routes';

const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/projects', projectRouter);
apiRouter.use('/analyses', analysisRouter);

export { apiRouter };
