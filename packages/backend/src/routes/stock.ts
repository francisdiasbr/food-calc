import { Router, Request, Response } from 'express';
import { StockItem } from '../models/StockItem.js';
import { handle } from '../utils/handle.js';
import { pickDefined } from '../utils/pick.js';

const router = Router();

router.get('/', handle('[Stock] Error listing:', 'Failed to list stock items', async (_req: Request, res: Response) => {
  const items = await StockItem.find().sort({ category: 1, name: 1 });
  res.json(items);
}));

router.post('/', handle('[Stock] Error creating:', 'Failed to create stock item', async (req: Request, res: Response) => {
  const { category, expiryDate, name, notes, purchaseDate, quantity } = req.body;
  if (!name || !quantity) {
    res.status(400).json({ error: 'name and quantity are required' });
    return;
  }
  const item = await StockItem.create({ category, expiryDate, name, notes, purchaseDate, quantity });
  res.status(201).json(item);
}));

router.patch('/:id', handle('[Stock] Error updating:', 'Failed to update stock item', async (req: Request, res: Response) => {
  const update = pickDefined(req.body, ['category', 'expiryDate', 'name', 'notes', 'purchaseDate', 'quantity']);
  // Data vazia limpa o campo
  if (update.expiryDate !== undefined) update.expiryDate = update.expiryDate || null;
  if (update.purchaseDate !== undefined) update.purchaseDate = update.purchaseDate || null;

  const item = await StockItem.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!item) { res.status(404).json({ error: 'Item not found' }); return; }
  res.json(item);
}));

router.delete('/:id', handle('[Stock] Error deleting:', 'Failed to delete stock item', async (req: Request, res: Response) => {
  await StockItem.findByIdAndDelete(req.params.id);
  res.json({ success: true });
}));

export default router;
