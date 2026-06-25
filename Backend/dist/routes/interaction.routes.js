import { Router } from 'express';
import { createInteraction, getInteractions, deleteInteraction, } from '../controllers/interaction.controller.js';
import { authenticateToken } from '../middleware/auth.js';
const router = Router();
router.use(authenticateToken);
router.post('/', createInteraction);
router.get('/', getInteractions);
router.delete('/:id', deleteInteraction);
export default router;
