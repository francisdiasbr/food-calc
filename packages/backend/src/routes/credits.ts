import { Router, Request, Response } from 'express';
import { CreditEntry } from '../models/CreditEntry.js';
import { ensureMonthlyCredits } from '../services/monthlyCredits.js';
import { toMonth } from '../utils/dates.js';
import { handle } from '../utils/handle.js';

const router = Router();

router.get('/', handle('[Credits] Error listing:', 'Failed to list credits', async (_req: Request, res: Response) => {
  await ensureMonthlyCredits();
  const credits = await CreditEntry.find().sort({ date: -1 });
  res.json(credits);
}));

router.post('/', handle('[Credits] Error saving:', 'Failed to save credit', async (req: Request, res: Response) => {
  const { amount, date, description } = req.body;
  if (!date || !amount) {
    res.status(400).json({ error: 'date and amount are required' });
    return;
  }
  const d = new Date(date);
  const credit = await CreditEntry.create({
    amount,
    date: d,
    description: description || 'Vale Alimentação',
    month: toMonth(d),
  });
  console.log(`[Credits] Saved: "${credit.description}" — R$ ${credit.amount} em ${d.toLocaleDateString('pt-BR')}`);
  res.status(201).json(credit);
}));

router.delete('/:id', handle('[Credits] Error deleting:', 'Failed to delete credit', async (req: Request, res: Response) => {
  await CreditEntry.findByIdAndDelete(req.params.id);
  res.json({ success: true });
}));

export default router;
