import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/database.js';
import caloriesRouter from './routes/calories.js';
import favoritesRouter from './routes/favorites.js';
import dailyMealsRouter from './routes/dailyMeals.js';
import parseMealsRouter from './routes/parseMeals.js';
import nutritionFromImageRouter from './routes/nutritionFromImage.js';
import categorizeRouter from './routes/categorize.js';
import foodImageRouter from './routes/foodImage.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request timing logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} — ${ms}ms`);
  });
  next();
});

app.use('/api/calories', caloriesRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/daily-meals', dailyMealsRouter);
app.use('/api/parse-meals', parseMealsRouter);
app.use('/api/nutrition-from-image', nutritionFromImageRouter);
app.use('/api/categorize', categorizeRouter);
app.use('/api/food-image', foodImageRouter);

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
