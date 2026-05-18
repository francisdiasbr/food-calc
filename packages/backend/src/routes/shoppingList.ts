import { Router, Request, Response } from 'express';
import { ShoppingItem } from '../models/ShoppingItem.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const items = await ShoppingItem.find().sort({ createdAt: 1 }).lean();
  res.json(items);
});

router.post('/', async (req: Request, res: Response) => {
  const { name, quantity, category } = req.body;
  if (!name?.trim()) { res.status(400).json({ error: 'name required' }); return; }
  const item = await ShoppingItem.create({
    name: name.trim(),
    quantity: quantity?.trim() || '',
    category: category?.trim() || 'Outros',
  });
  res.json(item);
});

// Limpar todos os marcados — deve vir antes de /:id
router.delete('/checked', async (_req: Request, res: Response) => {
  await ShoppingItem.deleteMany({ checked: true });
  res.json({ ok: true });
});

router.patch('/:id', async (req: Request, res: Response) => {
  const item = await ShoppingItem.findById(req.params.id);
  if (!item) { res.status(404).json({ error: 'not found' }); return; }
  if ('quantity' in req.body) {
    item.quantity = req.body.quantity?.trim() ?? '';
  } else {
    item.checked = !item.checked;
  }
  await item.save();
  res.json(item);
});

router.delete('/:id', async (req: Request, res: Response) => {
  await ShoppingItem.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
