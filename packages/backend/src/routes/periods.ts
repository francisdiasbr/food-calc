import { Router, Request, Response } from 'express';
import { Period } from '../models/Period.js';
import { handle } from '../utils/handle.js';

const router = Router();
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

router.get('/', handle('[Periods] Error listing:', 'Failed to list periods', async (_req: Request, res: Response) => {
  res.json(await Period.find().sort({ start: -1 }));
}));

// Mesmo início = correção do registro, não um segundo período
router.post('/', handle('[Periods] Error saving:', 'Failed to save period', async (req: Request, res: Response) => {
  const { end, start } = req.body;
  if (!ISO_DATE.test(start) || !ISO_DATE.test(end) || end < start) {
    res.status(400).json({ error: 'start and end (YYYY-MM-DD, end >= start) are required' });
    return;
  }
  const period = await Period.findOneAndUpdate({ start }, { end, start }, { new: true, upsert: true });
  res.status(201).json(period);
}));

router.delete('/:id', handle('[Periods] Error deleting:', 'Failed to delete period', async (req: Request, res: Response) => {
  await Period.findByIdAndDelete(req.params.id);
  res.json({ success: true });
}));

export default router;
