import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { AddDailyMealBody, DailyMealEntry, FavoriteEntry } from '../types';

function getBaseUrl(): string {
  const configured = Constants.expoConfig?.extra?.apiUrl as string | undefined;
  if (configured && configured !== 'http://localhost:3001') return configured;

  // Android emulator: 10.0.2.2 maps to the host machine
  if (Platform.OS === 'android') return 'http://10.0.2.2:3001';

  return 'http://localhost:3001';
}

const BASE_URL = getBaseUrl();

export async function getFavorites(): Promise<FavoriteEntry[]> {
  const res = await fetch(`${BASE_URL}/api/favorites`);
  if (!res.ok) throw new Error(`Erro ${res.status} ao buscar favoritos`);
  return res.json() as Promise<FavoriteEntry[]>;
}

export async function getDailyMeals(date: string): Promise<DailyMealEntry[]> {
  const res = await fetch(`${BASE_URL}/api/daily-meals?date=${date}`);
  if (!res.ok) throw new Error(`Erro ${res.status} ao buscar diário`);
  return res.json() as Promise<DailyMealEntry[]>;
}

export async function addDailyMeal(body: AddDailyMealBody): Promise<DailyMealEntry> {
  const res = await fetch(`${BASE_URL}/api/daily-meals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Erro ${res.status} ao adicionar entrada`);
  return res.json() as Promise<DailyMealEntry>;
}

export async function deleteDailyMeal(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/daily-meals/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Erro ${res.status} ao remover entrada`);
}
