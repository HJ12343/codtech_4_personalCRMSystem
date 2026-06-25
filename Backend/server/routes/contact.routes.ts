import { Router } from 'express';
import {
  createContact,
  getContacts,
  getContactById,
  updateContact,
  deleteContact,
} from '../controllers/contact.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/', createContact as any);
router.get('/', getContacts as any);
router.get('/:id', getContactById as any);
router.put('/:id', updateContact as any);
router.delete('/:id', deleteContact as any);

export default router;
