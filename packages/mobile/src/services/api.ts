import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { FavoriteEntry } from '../types';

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
