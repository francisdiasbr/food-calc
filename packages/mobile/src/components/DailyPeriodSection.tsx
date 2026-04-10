import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { DailyMealEntry, Nutrient, Period } from '../types';
import { DailyEntryCard } from './DailyEntryCard';

interface Props {
  period: Period;
  entries: DailyMealEntry[];
  onAdd: (period: Period) => void;
  onDelete: (id: string) => void;
}

const PERIOD_META: Record<Period, { label: string; icon: string; color: string }> = {
  manha: { label: 'Manhã', icon: '☀️', color: '#fef3c7' },
  almoco: { label: 'Almoço', icon: '🌤', color: '#dbeafe' },
  tarde: { label: 'Tarde', icon: '☁️', color: '#f0fdf4' },
  noite: { label: 'Noite', icon: '🌙', color: '#ede9fe' },
};

function getPeriodKcal(entries: DailyMealEntry[]): number {
  let total = 0;
  for (const entry of entries) {
    const en = entry.nutrients.find((n: Nutrient) => n.key === 'calories');
    if (en) total += en.value;
  }
  return Math.round(total);
}

export function DailyPeriodSection({ period, entries, onAdd, onDelete }: Props) {
  const meta = PERIOD_META[period];
  const kcal = getPeriodKcal(entries);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: meta.color }]}>
        <Text style={styles.icon}>{meta.icon}</Text>
        <Text style={styles.label}>{meta.label}</Text>
        <Text style={[styles.total, kcal === 0 && styles.totalEmpty]}>
          {kcal > 0 ? `${kcal} kcal` : '0 kcal'}
        </Text>
      </View>

      {entries.map((entry) => (
        <DailyEntryCard key={entry._id} entry={entry} onDelete={onDelete} />
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(period)} activeOpacity={0.7}>
        <Text style={styles.addText}>+ Adicionar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  total: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  totalEmpty: {
    color: '#cbd5e1',
  },
  addBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  addText: {
    fontSize: 13,
    color: '#6366f1',
    fontWeight: '600',
  },
});
