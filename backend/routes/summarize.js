import { Router } from 'express';
import { summarizeText } from '../controllers/summarizeController.js';

const router = Router();

router.post('/summarize', summarizeText);

export default router;
