import { Router } from 'express';
import {
  createInteraction,
  getInteractions,
  deleteInteraction,
} from '../controllers/interaction.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/', createInteraction as any);
router.get('/', getInteractions as any);
router.delete('/:id', deleteInteraction as any);

export default router;
