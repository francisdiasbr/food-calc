import { Router, Request, Response } from 'express';
import { StockItem } from '../models/StockItem.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const items = await StockItem.find().sort({ category: 1, name: 1 });
    res.json(items);
  } catch (error) {
    console.error('[Stock] Error listing:', error);
    res.status(500).json({ error: 'Failed to list stock items' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { name, quantity, category, notes, purchaseDate, expiryDate } = req.body;
  if (!name || !quantity) {
    res.status(400).json({ error: 'name and quantity are required' });
    return;
  }
  try {
    const item = await StockItem.create({ name, quantity, category, notes, purchaseDate, expiryDate });
    console.log(`[Stock] Added: "${name}" — ${quantity}`);
    res.status(201).json(item);
  } catch (error) {
    console.error('[Stock] Error creating:', error);
    res.status(500).json({ error: 'Failed to create stock item' });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  const { name, quantity, category, notes, purchaseDate, expiryDate } = req.body;
  try {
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
  } catch (error) {
    console.error('[Stock] Error updating:', error);
    res.status(500).json({ error: 'Failed to update stock item' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await StockItem.findByIdAndDelete(req.params.id);
    console.log(`[Stock] Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Stock] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete stock item' });
  }
});

export default router;
