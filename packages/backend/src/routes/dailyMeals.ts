import { Router, Request, Response } from 'express';
import { DailyMeal } from '../models/DailyMeal.js';

const router = Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

router.get('/summary', async (req: Request, res: Response) => {
  const { from, to } = req.query;
  const hasRange = typeof from === 'string' && DATE_RE.test(from) && typeof to === 'string' && DATE_RE.test(to);

  if ((from || to) && !hasRange) {
    res.status(400).json({ error: 'from and to must both be provided as YYYY-MM-DD' });
    return;
  }

  // Build date range: intervalo explícito (from..to) ou os últimos N dias
  const dates: string[] = [];
  if (hasRange) {
    const start = new Date(`${from}T00:00:00`);
    const end = new Date(`${to}T00:00:00`);
    if (start > end) {
      res.status(400).json({ error: 'from must not be after to' });
      return;
    }
    for (const d = new Date(start); d <= end && dates.length < 366; d.setDate(d.getDate() + 1)) {
      dates.push(toISO(d));
    }
  } else {
    const days = Math.min(Number(req.query.days) || 7, 90);
    const now = new Date();
    for (let i = 0; i < days; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      dates.push(toISO(d));
    }
  }

  try {
    const meals = await DailyMeal.find({ date: { $in: dates } });

    // Group by date and sum ALL nutrients
    const byDate = new Map<string, Record<string, number>>();
    for (const date of dates) {
      byDate.set(date, {});
    }
    for (const meal of meals) {
      const entry = byDate.get(meal.date);
      if (!entry) continue;
      for (const n of meal.nutrients) {
        entry[n.key] = (entry[n.key] || 0) + n.value;
      }
    }

    // Return oldest-first, only dates that have data
    const result = [...dates]
      .sort((a, b) => a.localeCompare(b))
      .filter(d => {
        const e = byDate.get(d)!;
        return (e.calories || 0) > 0;
      })
      .map(d => {
        const e = byDate.get(d)!;
        // Round all values
        const rounded: Record<string, number> = {};
        for (const [key, val] of Object.entries(e)) {
          rounded[key] = Math.round(val * 100) / 100;
        }
        return { date: d, nutrients: rounded };
      });

    res.json(result);
  } catch (error) {
    console.error('[DailyMeals] Error fetching summary:', error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

router.get('/top-foods', async (_req: Request, res: Response) => {
  try {
    const result = await DailyMeal.aggregate([
      { $group: { _id: { period: '$period', food: '$food' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $group: { _id: '$_id.period', foods: { $push: '$_id.food' } } },
      { $project: { _id: 0, period: '$_id', foods: { $slice: ['$foods', 10] } } },
    ]);
    const map: Record<string, string[]> = {};
    for (const r of result) map[r.period] = r.foods;
    res.json(map);
  } catch (error) {
    console.error('[DailyMeals] Error fetching top foods:', error);
    res.status(500).json({ error: 'Failed to fetch top foods' });
  }
});

router.get('/dates', async (_req: Request, res: Response) => {
  try {
    const dates = await DailyMeal.distinct('date');
    dates.sort((a: string, b: string) => b.localeCompare(a));
    res.json(dates);
  } catch (error) {
    console.error('[DailyMeals] Error listing dates:', error);
    res.status(500).json({ error: 'Failed to list dates' });
  }
});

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
  const { date, period, food, quantity, source, nutrients } = req.body;

  if (!date || !food || !nutrients) {
    res.status(400).json({ error: 'date, food, and nutrients are required' });
    return;
  }

  try {
    const meal = await DailyMeal.create({ date, period: period || 'manha', food, quantity, source, nutrients });
    console.log(`[DailyMeals] Added: "${food}" (${quantity}) on ${date} [${period || 'manha'}]`);
    res.status(201).json(meal);
  } catch (error) {
    console.error('[DailyMeals] Error adding:', error);
    res.status(500).json({ error: 'Failed to add daily meal' });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { quantity, nutrients } = req.body;

  try {
    const meal = await DailyMeal.findById(id);
    if (!meal) {
      res.status(404).json({ error: 'Meal not found' });
      return;
    }
    if (quantity !== undefined) meal.quantity = quantity;
    if (nutrients !== undefined) meal.nutrients = nutrients;
    await meal.save();
    console.log(`[DailyMeals] Updated qty: "${meal.food}" → ${quantity}`);
    res.json(meal);
  } catch (error) {
    console.error('[DailyMeals] Error updating:', error);
    res.status(500).json({ error: 'Failed to update daily meal' });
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
