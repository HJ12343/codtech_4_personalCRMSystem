import { Router } from 'express';
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from '../controllers/task.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/', createTask as any);
router.get('/', getTasks as any);
router.put('/:id', updateTask as any);
router.delete('/:id', deleteTask as any);

export default router;
