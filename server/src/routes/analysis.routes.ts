import { Router } from 'express';
import {
  getAnalysisByIdController,
  verifyAnalysisController,
} from '../controllers/analysis.controller';
import { requireAuth } from '../middleware/auth.middleware';

const analysisRouter = Router();

analysisRouter.use(requireAuth);
analysisRouter.get('/:analysisId', getAnalysisByIdController);
analysisRouter.post('/:analysisId/verify', verifyAnalysisController);

export { analysisRouter };
