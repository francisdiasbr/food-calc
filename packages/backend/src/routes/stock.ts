import { Router, Request, Response } from 'express';
import { StockItem } from '../models/StockItem.js';
import { handle } from '../utils/handle.js';

const router = Router();

router.get('/', handle('[Stock] Error listing:', 'Failed to list stock items', async (_req: Request, res: Response) => {
  const items = await StockItem.find().sort({ category: 1, name: 1 });
  res.json(items);
}));

router.post('/', handle('[Stock] Error creating:', 'Failed to create stock item', async (req: Request, res: Response) => {
  const { name, quantity, category, notes, purchaseDate, expiryDate } = req.body;
  if (!name || !quantity) {
    res.status(400).json({ error: 'name and quantity are required' });
    return;
  }
  const item = await StockItem.create({ name, quantity, category, notes, purchaseDate, expiryDate });
  console.log(`[Stock] Added: "${name}" — ${quantity}`);
  res.status(201).json(item);
}));

router.patch('/:id', handle('[Stock] Error updating:', 'Failed to update stock item', async (req: Request, res: Response) => {
  const { name, quantity, category, notes, purchaseDate, expiryDate } = req.body;
  const update: Record<string, unknown> = {};
  if (name !== undefined) update.name = name;
  if (quantity !== undefined) update.quantity = quantity;
  if (category !== undefined) update.category = category;
  if (notes !== undefined) update.notes = notes;
  if (purchaseDate !== undefined) update.purchaseDate = purchaseDate || null;
  if (expiryDate !== undefined) update.expiryDate = expiryDate || null;

  const item = await StockItem.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!item) { res.status(404).json({ error: 'Item not found' }); return; }
  console.log(`[Stock] Updated: ${req.params.id}`);
  res.json(item);
}));

router.delete('/:id', handle('[Stock] Error deleting:', 'Failed to delete stock item', async (req: Request, res: Response) => {
  await StockItem.findByIdAndDelete(req.params.id);
  console.log(`[Stock] Deleted: ${req.params.id}`);
  res.json({ success: true });
}));

export default router;
