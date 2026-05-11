import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const router = Router();

// food-calc/input/input_images/ — relative to project root
const INPUT_DIR = path.resolve(__dirname, '..', '..', '..', '..', 'input', 'input_images');
fs.mkdirSync(INPUT_DIR, { recursive: true });

interface PendingLabel {
  id: string;
  imagePath: string;
  createdAt: number;
  result?: ParseResult;
}

interface ParseResult {
  composition?: string;
  food: string;
  foodImage?: string;
  nutrients: Record<string, number>;
  quantity: string;
}

// In-memory store — persists while backend is running
const pending = new Map<string, PendingLabel>();

// POST /api/parse-nutrition-label — save image to input/input_images/, return id
router.post('/', (req: Request<{}, {}, { image: string; mimeType: string }>, res: Response) => {
  const { image, mimeType } = req.body;

  if (!image || !mimeType) {
    res.status(400).json({ error: 'image and mimeType are required' });
    return;
  }

  const ext = mimeType.split('/')[1] || 'jpg';
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const imagePath = path.join(INPUT_DIR, `food-calc-label-${id}.${ext}`);

  fs.writeFileSync(imagePath, Buffer.from(image, 'base64'));
  pending.set(id, { id, imagePath, createdAt: Date.now() });

  console.log(`[ParseNutritionLabel] Saved ${imagePath}`);
  res.json({ id });
});

// GET /api/parse-nutrition-label/pending — list pending (for skill)
router.get('/pending', (_req: Request, res: Response) => {
  const list = [...pending.values()]
    .filter(p => !p.result)
    .map(({ id, imagePath, createdAt }) => ({ id, imagePath, createdAt }));
  res.json(list);
});

// POST /api/parse-nutrition-label/:id/result — skill submits extracted data
router.post('/:id/result', (req: Request<{ id: string }, {}, ParseResult>, res: Response) => {
  const { id } = req.params;
  const entry = pending.get(id);

  if (!entry) {
    res.status(404).json({ error: 'Pending label not found' });
    return;
  }

  entry.result = req.body;
  console.log(`[ParseNutritionLabel] Result for ${id}: "${req.body.food}"`);
  res.json({ ok: true });
});

// GET /api/parse-nutrition-label/:id/result — frontend polls
router.get('/:id/result', (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  const entry = pending.get(id);

  if (!entry) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  if (!entry.result) {
    res.json({ status: 'pending' });
    return;
  }

  try { fs.unlinkSync(entry.imagePath); } catch { /* ignore */ }
  pending.delete(id);

  res.json({ status: 'done', ...entry.result });
});

export default router;
