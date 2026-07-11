import { Router, Request, Response } from 'express';
import { Profile } from '../models/Profile.js';

const router = Router();

const KEY = 'default';

// Get the profile (null quando ainda não foi preenchido)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const profile = await Profile.findOne({ key: KEY });
    res.json(profile);
  } catch (error) {
    console.error('[Profile] Error fetching:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Create or update the profile (upsert)
router.put('/', async (req: Request, res: Response) => {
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

  try {
    const profile = await Profile.findOneAndUpdate(
      { key: KEY },
      { key: KEY, sex, birthDate, heightCm, weightKg, activityLevel, goal, macroSplit, overrides: overrides ?? {} },
      { upsert: true, new: true, runValidators: true }
    );
    console.log('[Profile] Saved');
    res.json(profile);
  } catch (error) {
    console.error('[Profile] Error saving:', error);
    res.status(500).json({ error: 'Failed to save profile' });
  }
});

export default router;
