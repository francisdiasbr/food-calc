import { Router, Request, Response } from 'express';
import { CreditEntry } from '../models/CreditEntry.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const credits = await CreditEntry.find().sort({ date: -1 });
    res.json(credits);
  } catch {
    res.status(500).json({ error: 'Failed to list credits' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { date, amount, description } = req.body;
  if (!date || !amount) {
    res.status(400).json({ error: 'date and amount are required' });
    return;
  }
  try {
    const d = new Date(date);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const credit = await CreditEntry.create({
      date: d,
      amount,
      description: description || 'Vale Alimentação',
      month,
    });
    console.log(`[Credits] Saved: "${credit.description}" — R$ ${credit.amount} em ${d.toLocaleDateString('pt-BR')}`);
    res.status(201).json(credit);
  } catch {
    res.status(500).json({ error: 'Failed to save credit' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await CreditEntry.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete credit' });
  }
});

export default router;
