import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { DailyMealEntry, Nutrient } from '../types';

interface Props {
  entry: DailyMealEntry;
  onDelete: (id: string) => void;
}

function getKcal(nutrients: Nutrient[]): number | null {
  const en = nutrients.find((n) => n.key === 'ENERC_KCAL');
  return en ? Math.round(en.value) : null;
}

export function DailyEntryCard({ entry, onDelete }: Props) {
  const kcal = getKcal(entry.nutrients);

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.food}
        </Text>
        <Text style={styles.qty}>{entry.quantity}</Text>
      </View>
      {kcal !== null && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{kcal} kcal</Text>
        </View>
      )}
      <TouchableOpacity
        onPress={() => onDelete(entry._id)}
        style={styles.deleteBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.deleteText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
  },
  qty: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
    fontStyle: 'italic',
  },
  badge: {
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563eb',
  },
  deleteBtn: {
    padding: 4,
  },
  deleteText: {
    fontSize: 14,
    color: '#94a3b8',
  },
});
