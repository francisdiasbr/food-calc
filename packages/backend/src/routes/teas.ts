import { Router, Request, Response } from 'express';
import { Tea } from '../models/Tea.js';
import { FavoriteFood } from '../models/FavoriteFood.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const teas = await Tea.find().sort({ updatedAt: -1 });
    res.json(teas);
  } catch (error) {
    console.error('[Teas] Error listing:', error);
    res.status(500).json({ error: 'Failed to list teas' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { name, category, herbs, benefits, prepMethod } = req.body;

  if (!name || !herbs || !Array.isArray(herbs) || herbs.length === 0) {
    res.status(400).json({ error: 'name and at least one herb are required' });
    return;
  }

  try {
    const tea = await Tea.create({ name, category, herbs, benefits, prepMethod });
    console.log(`[Teas] Created: "${name}" with ${herbs.length} herbs`);

    const foodKey = name.trim().toLowerCase().replace(/\s+/g, '_');
    await FavoriteFood.findOneAndUpdate(
      { foodKey, category: 'Chás' },
      {
        foodKey,
        quantityKey: '1_xicara',
        food: name,
        quantity: '1 xícara',
        source: 'manual',
        category: 'Chás',
        nutrients: [],
      },
      { upsert: true, new: true }
    );
    console.log(`[Teas] Saved as favorite: "${name}" (1 xícara)`);

    res.status(201).json(tea);
  } catch (error) {
    console.error('[Teas] Error creating:', error);
    res.status(500).json({ error: 'Failed to create tea' });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  const { name, category, herbs, benefits, prepMethod } = req.body;
  try {
    const update: Record<string, unknown> = {};
    if (name !== undefined) update.name = name;
    if (category !== undefined) update.category = category;
    if (herbs !== undefined) update.herbs = herbs;
    if (benefits !== undefined) update.benefits = benefits;
    if (prepMethod !== undefined) update.prepMethod = prepMethod;

    const tea = await Tea.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!tea) { res.status(404).json({ error: 'Tea not found' }); return; }

    if (name !== undefined) {
      const foodKey = name.trim().toLowerCase().replace(/\s+/g, '_');
      await FavoriteFood.findOneAndUpdate(
        { foodKey, category: 'Chás' },
        { foodKey, quantityKey: '1_xicara', food: name, quantity: '1 xícara', source: 'manual', category: 'Chás', nutrients: [] },
        { upsert: true, new: true }
      );
    }

    console.log(`[Teas] Updated: ${req.params.id}`);
    res.json(tea);
  } catch (error) {
    console.error('[Teas] Error updating:', error);
    res.status(500).json({ error: 'Failed to update tea' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const tea = await Tea.findByIdAndDelete(req.params.id);
    if (tea) {
      const foodKey = tea.name.trim().toLowerCase().replace(/\s+/g, '_');
      await FavoriteFood.deleteOne({ foodKey, category: 'Chás' });
    }
    console.log(`[Teas] Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Teas] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete tea' });
  }
});

export default router;
