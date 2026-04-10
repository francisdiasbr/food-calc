import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { getFavorites } from '../../src/services/api';
import { CategorySectionHeader } from '../../src/components/CategorySection';
import { FoodItem } from '../../src/components/FoodItem';
import { SearchBar } from '../../src/components/SearchBar';
import { CATEGORY_ORDER } from '../../src/constants/categories';
import type { CategorySection, FavoriteEntry } from '../../src/types';

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch {
      setError('Não foi possível carregar os alimentos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const sections = useMemo<CategorySection[]>(() => {
    const filtered = query.trim()
      ? favorites.filter((f) => f.food.toLowerCase().includes(query.toLowerCase()))
      : favorites;

    const map = new Map<string, FavoriteEntry[]>();
    for (const item of filtered) {
      const cat = item.category || 'Outros';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(item);
    }

    const ordered: CategorySection[] = [];
    for (const cat of CATEGORY_ORDER) {
      if (map.has(cat)) {
        ordered.push({ title: cat, data: map.get(cat)! });
      }
    }
    for (const [cat, data] of map.entries()) {
      if (!CATEGORY_ORDER.includes(cat)) {
        ordered.push({ title: cat, data });
      }
    }

    return ordered;
  }, [favorites, query]);

  const handlePress = useCallback(
    (item: FavoriteEntry) => {
      router.push({
        pathname: '/food/[id]',
        params: { id: item._id, data: JSON.stringify(item) },
      });
    },
    [router],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={() => void load()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <SearchBar value={query} onChangeText={setQuery} />
      {sections.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Nenhum alimento encontrado.</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <FoodItem item={item} onPress={handlePress} />}
          renderSectionHeader={({ section }) => (
            <CategorySectionHeader title={section.title} count={section.data.length} />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void load(true)}
              tintColor="#6366f1"
            />
          }
          stickySectionHeadersEnabled
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { paddingBottom: 32 },
  errorText: { fontSize: 15, color: '#ef4444', textAlign: 'center', marginBottom: 16 },
  retryBtn: { backgroundColor: '#6366f1', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  emptyText: { fontSize: 15, color: '#94a3b8', textAlign: 'center' },
});
