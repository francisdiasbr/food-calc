import { Router, Request, Response } from 'express';
import { BodyMeasurement } from '../models/BodyMeasurement.js';

const router = Router();

// List all measurements (newest first)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const measurements = await BodyMeasurement.find().sort({ date: -1 });
    res.json(measurements);
  } catch (error) {
    console.error('[Body] Error listing:', error);
    res.status(500).json({ error: 'Failed to list measurements' });
  }
});

// Create or update measurement (upsert by date)
router.post('/', async (req: Request, res: Response) => {
  const { date, ...data } = req.body;

  if (!date) {
    res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });
    return;
  }

  try {
    const measurement = await BodyMeasurement.findOneAndUpdate(
      { date },
      { date, ...data },
      { upsert: true, new: true, runValidators: true }
    );
    console.log(`[Body] Saved measurement for ${date}`);
    res.status(201).json(measurement);
  } catch (error) {
    console.error('[Body] Error saving:', error);
    res.status(500).json({ error: 'Failed to save measurement' });
  }
});

export default router;
