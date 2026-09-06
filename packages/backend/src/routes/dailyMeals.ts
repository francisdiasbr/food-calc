import { Router, Request, Response } from 'express';
import { DailyMeal } from '../models/DailyMeal.js';

const router = Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 366;
const MAX_BULK_ENTRIES = 50;
const PERIODS = ['manha', 'almoco', 'tarde', 'noite'];

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type ParsedRange = { dates: string[] } | { error: string };

// Valida e expande ?from=&to= em datas ISO. Devolve null quando o intervalo não foi informado.
function parseRangeQuery(from: unknown, to: unknown): ParsedRange | null {
  if (from === undefined && to === undefined) return null;

  const validFrom = typeof from === 'string' && DATE_RE.test(from);
  const validTo = typeof to === 'string' && DATE_RE.test(to);
  if (!validFrom || !validTo) {
    return { error: 'from and to must both be provided as YYYY-MM-DD' };
  }
  if (from > to) {
    return { error: 'from must not be after to' };
  }

  const dates: string[] = [];
  const end = new Date(`${to}T00:00:00`);
  for (const d = new Date(`${from}T00:00:00`); d <= end && dates.length < MAX_RANGE_DAYS; d.setDate(d.getDate() + 1)) {
    dates.push(toISO(d));
  }
  return { dates };
}

router.get('/summary', async (req: Request, res: Response) => {
  const range = parseRangeQuery(req.query.from, req.query.to);
  if (range && 'error' in range) {
    res.status(400).json({ error: range.error });
    return;
  }

  // Build date range: intervalo explícito (from..to) ou os últimos N dias
  let dates: string[];
  if (range) {
    dates = range.dates;
  } else {
    dates = [];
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

  const range = parseRangeQuery(req.query.from, req.query.to);
  if (range && 'error' in range) {
    res.status(400).json({ error: range.error });
    return;
  }

  if (!range && (typeof date !== 'string' || !DATE_RE.test(date))) {
    res.status(400).json({ error: 'date (YYYY-MM-DD) or from/to range is required' });
    return;
  }

  // Intervalo devolve a lista plana ordenada por dia; o consumidor agrupa por date/period
  const filter = range ? { date: { $in: range.dates } } : { date };

  try {
    const meals = await DailyMeal.find(filter).sort({ date: 1, createdAt: 1 });
    res.json(meals);
  } catch (error) {
    console.error('[DailyMeals] Error listing:', error);
    res.status(500).json({ error: 'Failed to list daily meals' });
  }
});

// Insere várias entradas de uma vez; usado ao soltar uma seleção em outra célula da grade
router.post('/bulk', async (req: Request, res: Response) => {
  const { entries } = req.body;

  if (!Array.isArray(entries) || entries.length === 0) {
    res.status(400).json({ error: 'entries must be a non-empty array' });
    return;
  }
  if (entries.length > MAX_BULK_ENTRIES) {
    res.status(400).json({ error: `entries must not exceed ${MAX_BULK_ENTRIES} items` });
    return;
  }

  const invalid = entries.find((e: Record<string, unknown>) =>
    typeof e?.date !== 'string' || !DATE_RE.test(e.date) ||
    !e?.food || !Array.isArray(e?.nutrients) ||
    (e.period !== undefined && !PERIODS.includes(e.period as string))
  );
  if (invalid) {
    res.status(400).json({ error: 'every entry needs a valid date (YYYY-MM-DD), food, nutrients and period' });
    return;
  }

  try {
    const meals = await DailyMeal.insertMany(
      entries.map((e: Record<string, unknown>) => ({
        date: e.date,
        period: e.period || 'manha',
        food: e.food,
        quantity: e.quantity,
        source: e.source,
        nutrients: e.nutrients,
      }))
    );
    console.log(`[DailyMeals] Added ${meals.length} entries in bulk`);
    res.status(201).json(meals);
  } catch (error) {
    console.error('[DailyMeals] Error adding in bulk:', error);
    res.status(500).json({ error: 'Failed to add daily meals in bulk' });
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

// Move várias entradas de uma vez; usado ao soltar com Shift em outra célula da grade
router.patch('/bulk', async (req: Request, res: Response) => {
  const { ids, date, period } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: 'ids must be a non-empty array' });
    return;
  }
  if (ids.length > MAX_BULK_ENTRIES) {
    res.status(400).json({ error: `ids must not exceed ${MAX_BULK_ENTRIES} items` });
    return;
  }
  if (typeof date !== 'string' || !DATE_RE.test(date)) {
    res.status(400).json({ error: 'date must be YYYY-MM-DD' });
    return;
  }
  if (!PERIODS.includes(period)) {
    res.status(400).json({ error: `period must be one of ${PERIODS.join(', ')}` });
    return;
  }

  try {
    await DailyMeal.updateMany({ _id: { $in: ids } }, { date, period });
    const meals = await DailyMeal.find({ _id: { $in: ids } });
    console.log(`[DailyMeals] Moved ${meals.length} entries to ${date} [${period}]`);
    res.json(meals);
  } catch (error) {
    console.error('[DailyMeals] Error moving in bulk:', error);
    res.status(500).json({ error: 'Failed to move daily meals' });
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
