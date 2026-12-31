import { Router, Request, Response } from 'express';
import { MEAL_PERIODS } from '../models/DailyMeal.js';
import { MealPhoto } from '../models/MealPhoto.js';
import { handle } from '../utils/handle.js';

const router = Router();
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

router.get('/', handle('[MealPhotos] Error listing:', 'Failed to list meal photos', async (req: Request, res: Response) => {
  const { date } = req.query;
  if (typeof date !== 'string' || !DATE_RE.test(date)) {
    res.status(400).json({ error: 'date (YYYY-MM-DD) is required' });
    return;
  }
  res.json(await MealPhoto.find({ date }).sort({ createdAt: 1 }));
}));

router.post('/', handle('[MealPhotos] Error saving:', 'Failed to save meal photo', async (req: Request, res: Response) => {
  const { date, image, period } = req.body;
  if (!DATE_RE.test(date) || !MEAL_PERIODS.includes(period) || typeof image !== 'string' || !image.startsWith('data:image/')) {
    res.status(400).json({ error: 'date, period and image (data URL) are required' });
    return;
  }
  res.status(201).json(await MealPhoto.create({ date, image, period }));
}));

router.delete('/:id', handle('[MealPhotos] Error deleting:', 'Failed to delete meal photo', async (req: Request, res: Response) => {
  await MealPhoto.findByIdAndDelete(req.params.id);
  res.json({ success: true });
}));

export default router;
