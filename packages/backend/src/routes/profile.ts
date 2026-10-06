import { Router, Request, Response } from 'express';
import { Profile } from '../models/Profile.js';
import { handle } from '../utils/handle.js';

const router = Router();

const KEY = 'default';

// Get the profile (null quando ainda não foi preenchido)
router.get('/', handle('[Profile] Error fetching:', 'Failed to fetch profile', async (_req: Request, res: Response) => {
  const profile = await Profile.findOne({ key: KEY });
  res.json(profile);
}));

// Create or update the profile (upsert)
router.put('/', handle('[Profile] Error saving:', 'Failed to save profile', async (req: Request, res: Response) => {
  const { sex, birthDate, heightCm, weightKg, activityLevel, goal, macroSplit, overrides } = req.body;

  if (!sex || !birthDate || !heightCm || !weightKg || !activityLevel || !goal || !macroSplit) {
    res.status(400).json({ error: 'sex, birthDate, heightCm, weightKg, activityLevel, goal and macroSplit are required' });
    return;
  }

  const splitSum = macroSplit.protein + macroSplit.carbs + macroSplit.fat;
  if (Math.round(splitSum) !== 100) {
    res.status(400).json({ error: 'macroSplit percentages must add up to 100' });
    return;
  }

  const profile = await Profile.findOneAndUpdate(
    { key: KEY },
    { key: KEY, sex, birthDate, heightCm, weightKg, activityLevel, goal, macroSplit, overrides: overrides ?? {} },
    { upsert: true, new: true, runValidators: true }
  );
  console.log('[Profile] Saved');
  res.json(profile);
}));

export default router;
