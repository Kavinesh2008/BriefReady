import { Router } from 'express';
import {
  classifyAnalysisController,
  getAnalysisByIdController,
  verifyAnalysisController,
} from '../controllers/analysis.controller';
import { requireAuth } from '../middleware/auth.middleware';

const analysisRouter = Router();

analysisRouter.use(requireAuth);
analysisRouter.get('/:analysisId', getAnalysisByIdController);
analysisRouter.post('/:analysisId/verify', verifyAnalysisController);
analysisRouter.post('/:analysisId/classify', classifyAnalysisController);

export { analysisRouter };
