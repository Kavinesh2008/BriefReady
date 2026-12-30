import { Router } from 'express';
import {
  classifyAnalysisController,
  generateBriefController,
  generateQuestionsController,
  getAnalysisByIdController,
  getBriefController,
  getQuestionsController,
  projectCoverageController,
  updateBriefController,
  updateQuestionController,
  verifyAnalysisController,
} from '../controllers/analysis.controller';
import { requireAuth } from '../middleware/auth.middleware';

const analysisRouter = Router();

analysisRouter.use(requireAuth);
analysisRouter.get('/:analysisId', getAnalysisByIdController);
analysisRouter.post('/:analysisId/verify', verifyAnalysisController);
analysisRouter.post('/:analysisId/classify', classifyAnalysisController);
analysisRouter.post('/:analysisId/coverage', projectCoverageController);
analysisRouter.post('/:analysisId/questions', generateQuestionsController);
analysisRouter.get('/:analysisId/questions', getQuestionsController);
analysisRouter.patch('/:analysisId/questions/:questionId', updateQuestionController);
analysisRouter.post('/:analysisId/brief', generateBriefController);
analysisRouter.get('/:analysisId/brief', getBriefController);
analysisRouter.patch('/:analysisId/brief', updateBriefController);

export { analysisRouter };
