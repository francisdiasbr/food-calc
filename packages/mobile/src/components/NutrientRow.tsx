import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Nutrient } from '../types';

interface Props {
  nutrient: Nutrient;
}

export function NutrientRow({ nutrient }: Props) {
  const value = Number.isFinite(nutrient.value) ? nutrient.value.toFixed(1) : '—';
  const percent = nutrient.percent > 0 ? `${Math.round(nutrient.percent)}%` : null;

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{nutrient.label}</Text>
      <View style={styles.right}>
        <Text style={styles.value}>
          {value} {nutrient.unit}
        </Text>
        {percent && <Text style={styles.percent}>{percent} VD</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  label: {
    fontSize: 14,
    color: '#334155',
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
  },
  percent: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
});
