import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/database.js';
import caloriesRouter from './routes/calories.js';
import favoritesRouter from './routes/favorites.js';
import dailyMealsRouter from './routes/dailyMeals.js';
import foodImageRouter from './routes/foodImage.js';
import mealsRouter from './routes/meals.js';
import recipesRouter from './routes/recipes.js';
import parseNutritionLabelRouter from './routes/parseNutritionLabel.js';
import receiptsRouter from './routes/receipts.js';
import creditsRouter from './routes/credits.js';
import shoppingListRouter from './routes/shoppingList.js';
import stockRouter from './routes/stock.js';
import profileRouter from './routes/profile.js';
import recipeCategoriesRouter from './routes/recipeCategories.js';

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

// Health check (usado pelo Render e para "manter acordado" no free tier)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/calories', caloriesRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/daily-meals', dailyMealsRouter);
app.use('/api/food-image', foodImageRouter);
app.use('/api/meals', mealsRouter);
app.use('/api/recipes', recipesRouter);
app.use('/api/parse-nutrition-label', parseNutritionLabelRouter);
app.use('/api/receipts', receiptsRouter);
app.use('/api/credits', creditsRouter);
app.use('/api/shopping-list', shoppingListRouter);
app.use('/api/stock', stockRouter);
app.use('/api/profile', profileRouter);
app.use('/api/recipe-categories', recipeCategoriesRouter);

connectDatabase().then(() => {
  // Bind em 0.0.0.0 (todas as interfaces IPv4) para permitir acesso pelo
  // celular na rede local. O default do Node (::) nem sempre aceita o IPv4 da LAN.
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
});
