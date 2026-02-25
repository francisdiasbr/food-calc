import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/database.js';
import caloriesRouter from './routes/calories.js';
import favoritesRouter from './routes/favorites.js';
import dailyMealsRouter from './routes/dailyMeals.js';
import parseMealsRouter from './routes/parseMeals.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/calories', caloriesRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/daily-meals', dailyMealsRouter);
app.use('/api/parse-meals', parseMealsRouter);

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
