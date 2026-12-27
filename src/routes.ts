import { Router } from 'express';
import { createReview } from './controllers/review.controller';

export const router = Router();
router.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
router.post('/reviews', createReview);
