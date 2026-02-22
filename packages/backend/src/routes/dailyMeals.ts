import { Router, Request, Response } from 'express';
import { DailyMeal } from '../models/DailyMeal.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { date } = req.query;

  if (!date || typeof date !== 'string') {
    res.status(400).json({ error: 'date query parameter is required (YYYY-MM-DD)' });
    return;
  }

  try {
    const meals = await DailyMeal.find({ date }).sort({ createdAt: 1 });
    res.json(meals);
  } catch (error) {
    console.error('[DailyMeals] Error listing:', error);
    res.status(500).json({ error: 'Failed to list daily meals' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { date, food, quantity, source, nutrients } = req.body;

  if (!date || !food || !nutrients) {
    res.status(400).json({ error: 'date, food, and nutrients are required' });
    return;
  }

  try {
    const meal = await DailyMeal.create({ date, food, quantity, source, nutrients });
    console.log(`[DailyMeals] Added: "${food}" (${quantity}) on ${date}`);
    res.status(201).json(meal);
  } catch (error) {
    console.error('[DailyMeals] Error adding:', error);
    res.status(500).json({ error: 'Failed to add daily meal' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const deleted = await DailyMeal.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({ error: 'Meal not found' });
      return;
    }
    console.log(`[DailyMeals] Removed: "${deleted.food}" from ${deleted.date}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[DailyMeals] Error removing:', error);
    res.status(500).json({ error: 'Failed to remove daily meal' });
  }
});

export default router;
