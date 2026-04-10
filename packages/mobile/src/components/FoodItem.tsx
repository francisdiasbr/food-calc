import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { FavoriteEntry, Nutrient } from '../types';

interface Props {
  item: FavoriteEntry;
  onPress: (item: FavoriteEntry) => void;
}

function getKcal(nutrients: Nutrient[]): number | null {
  const en = nutrients.find((n) => n.key === 'ENERC_KCAL');
  return en ? Math.round(en.value) : null;
}

export function FoodItem({ item, onPress }: Props) {
  const kcal = getKcal(item.nutrients);

  return (
    <TouchableOpacity style={styles.row} onPress={() => onPress(item)} activeOpacity={0.7}>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.food}
        </Text>
        <Text style={styles.qty}>{item.quantity}</Text>
      </View>
      {kcal !== null && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{kcal} kcal</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    backgroundColor: '#fff',
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1e293b',
  },
  qty: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
    fontStyle: 'italic',
  },
  badge: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
  },
});
