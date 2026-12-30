import { Router } from 'express';
import {
  classifyAnalysisController,
  getAnalysisByIdController,
  projectCoverageController,
  verifyAnalysisController,
} from '../controllers/analysis.controller';
import { requireAuth } from '../middleware/auth.middleware';

const analysisRouter = Router();

analysisRouter.use(requireAuth);
analysisRouter.get('/:analysisId', getAnalysisByIdController);
analysisRouter.post('/:analysisId/verify', verifyAnalysisController);
analysisRouter.post('/:analysisId/classify', classifyAnalysisController);
analysisRouter.post('/:analysisId/coverage', projectCoverageController);

export { analysisRouter };
