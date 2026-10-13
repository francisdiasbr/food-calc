import { Router, Request, Response } from 'express';
import { ShoppingItem } from '../models/ShoppingItem.js';
import { handle } from '../utils/handle.js';

const router = Router();

router.get('/', handle('[ShoppingList] Error listing:', 'Failed to list shopping items', async (_req: Request, res: Response) => {
  const items = await ShoppingItem.find().sort({ createdAt: 1 }).lean();
  res.json(items);
}));

router.post('/', handle('[ShoppingList] Error creating:', 'Failed to create shopping item', async (req: Request, res: Response) => {
  const { category, name, quantity } = req.body;
  if (!name?.trim()) { res.status(400).json({ error: 'name required' }); return; }
  const item = await ShoppingItem.create({
    category: category?.trim() || 'Outros',
    name: name.trim(),
    quantity: quantity?.trim() || '',
  });
  res.json(item);
}));

// Limpar todos os marcados — deve vir antes de /:id
router.delete('/checked', handle('[ShoppingList] Error clearing checked:', 'Failed to clear checked items', async (_req: Request, res: Response) => {
  await ShoppingItem.deleteMany({ checked: true });
  res.json({ ok: true });
}));

router.patch('/:id', handle('[ShoppingList] Error updating:', 'Failed to update shopping item', async (req: Request, res: Response) => {
  const item = await ShoppingItem.findById(req.params.id);
  if (!item) { res.status(404).json({ error: 'not found' }); return; }
  if ('quantity' in req.body) {
    item.quantity = req.body.quantity?.trim() ?? '';
  } else {
    item.checked = !item.checked;
  }
  await item.save();
  res.json(item);
}));

router.delete('/:id', handle('[ShoppingList] Error deleting:', 'Failed to delete shopping item', async (req: Request, res: Response) => {
  await ShoppingItem.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

export default router;
