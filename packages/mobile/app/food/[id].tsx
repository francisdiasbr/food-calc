import React, { useMemo } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect } from 'react';

import { NutrientRow } from '../../src/components/NutrientRow';
import { getCategoryColors } from '../../src/constants/categories';
import type { FavoriteEntry, Nutrient } from '../../src/types';

const SOURCE_LABELS: Record<string, string> = {
  edamam: 'Edamam',
  manual: 'Manual',
  claude: 'Claude',
  openai: 'OpenAI',
};

const SOURCE_COLORS: Record<string, { bg: string; text: string }> = {
  edamam: { bg: '#dbeafe', text: '#1d4ed8' },
  manual: { bg: '#dcfce7', text: '#15803d' },
  claude: { bg: '#ede9fe', text: '#6d28d9' },
  openai: { bg: '#f0fdf4', text: '#166534' },
};

function getKcal(nutrients: Nutrient[]): number | null {
  const en = nutrients.find((n) => n.key === 'ENERC_KCAL');
  return en ? Math.round(en.value) : null;
}

export default function FoodDetailScreen() {
  const params = useLocalSearchParams<{ id: string; data: string }>();
  const navigation = useNavigation();

  const item = useMemo<FavoriteEntry | null>(() => {
    try {
      return JSON.parse(params.data) as FavoriteEntry;
    } catch {
      return null;
    }
  }, [params.data]);

  useEffect(() => {
    if (item) {
      navigation.setOptions({ title: item.food });
    }
  }, [item, navigation]);

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Alimento não encontrado.</Text>
      </View>
    );
  }

  const kcal = getKcal(item.nutrients);
  const categoryColors = getCategoryColors(item.category ?? 'Outros');
  const sourceKey = item.source?.toLowerCase() ?? '';
  const sourceLabel = SOURCE_LABELS[sourceKey] ?? item.source ?? 'Desconhecido';
  const sourceBadge = SOURCE_COLORS[sourceKey] ?? { bg: '#f1f5f9', text: '#475569' };
  const imageUri = item.foodImage ?? item.image ?? null;

  const macros = item.nutrients.filter((n) =>
    ['ENERC_KCAL', 'PROCNT', 'CHOCDF', 'FAT', 'FIBTG'].includes(n.key),
  );
  const others = item.nutrients.filter(
    (n) => !['ENERC_KCAL', 'PROCNT', 'CHOCDF', 'FAT', 'FIBTG'].includes(n.key),
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header card */}
      <View style={styles.card}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : null}

        <Text style={styles.name}>{item.food}</Text>
        <Text style={styles.qty}>{item.quantity}</Text>

        <View style={styles.badges}>
          {item.category && (
            <View style={[styles.badge, { backgroundColor: categoryColors.bg }]}>
              <Text style={[styles.badgeText, { color: categoryColors.text }]}>
                {item.category}
              </Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: sourceBadge.bg }]}>
            <Text style={[styles.badgeText, { color: sourceBadge.text }]}>{sourceLabel}</Text>
          </View>
          {kcal !== null && (
            <View style={[styles.badge, { backgroundColor: '#eff6ff' }]}>
              <Text style={[styles.badgeText, { color: '#2563eb' }]}>{kcal} kcal</Text>
            </View>
          )}
        </View>
      </View>

      {/* Macros */}
      {macros.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Macronutrientes</Text>
          <View style={styles.nutrientCard}>
            {macros.map((n) => (
              <NutrientRow key={n.key} nutrient={n} />
            ))}
          </View>
        </View>
      )}

      {/* Others */}
      {others.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Outros Nutrientes</Text>
          <View style={styles.nutrientCard}>
            {others.map((n) => (
              <NutrientRow key={n.key} nutrient={n} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 15, color: '#ef4444' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  qty: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
    marginLeft: 2,
  },
  nutrientCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
});
