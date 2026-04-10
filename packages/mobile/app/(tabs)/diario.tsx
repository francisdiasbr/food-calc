import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addDailyMeal, deleteDailyMeal, getDailyMeals, getFavorites } from '../../src/services/api';
import { AddFoodModal } from '../../src/components/AddFoodModal';
import { DateHeader } from '../../src/components/DateHeader';
import { DailyPeriodSection } from '../../src/components/DailyPeriodSection';
import { getTodayDate, shiftDate } from '../../src/utils/date';
import type { DailyMealEntry, FavoriteEntry, Nutrient, Period } from '../../src/types';

const PERIODS: Period[] = ['manha', 'almoco', 'tarde', 'noite'];

function getTotalKcal(entries: DailyMealEntry[]): number {
  let total = 0;
  for (const entry of entries) {
    const en = entry.nutrients.find((n: Nutrient) => n.key === 'ENERC_KCAL');
    if (en) total += en.value;
  }
  return Math.round(total);
}

export default function DiarioScreen() {
  const [selectedDate, setSelectedDate] = useState(getTodayDate);
  const [entries, setEntries] = useState<DailyMealEntry[]>([]);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalPeriod, setModalPeriod] = useState<Period>('manha');

  // Load favorites once on mount
  useEffect(() => {
    getFavorites()
      .then(setFavorites)
      .catch(() => {/* favorites unavailable — modal will show empty */});
  }, []);

  const loadEntries = useCallback(async (date: string, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const data = await getDailyMeals(date);
      setEntries(data);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries(selectedDate);
  }, [selectedDate, loadEntries]);

  const entriesByPeriod = useMemo(() => {
    const map: Record<Period, DailyMealEntry[]> = {
      manha: [],
      almoco: [],
      tarde: [],
      noite: [],
    };
    for (const entry of entries) {
      if (map[entry.period]) {
        map[entry.period].push(entry);
      }
    }
    return map;
  }, [entries]);

  const totalKcal = useMemo(() => getTotalKcal(entries), [entries]);

  function handlePrev() {
    setSelectedDate((d) => shiftDate(d, -1));
  }

  function handleNext() {
    setSelectedDate((d) => shiftDate(d, 1));
  }

  function handleToday() {
    setSelectedDate(getTodayDate());
  }

  function handleOpenModal(period: Period) {
    setModalPeriod(period);
    setModalVisible(true);
  }

  async function handleAddFood(item: FavoriteEntry) {
    const newEntry = await addDailyMeal({
      date: selectedDate,
      period: modalPeriod,
      food: item.food,
      quantity: item.quantity,
      source: item.source ?? 'alimento',
      nutrients: item.nutrients,
    });
    setEntries((prev) => [...prev, newEntry]);
    setModalVisible(false);
  }

  async function handleDelete(id: string) {
    await deleteDailyMeal(id);
    setEntries((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <DateHeader
        date={selectedDate}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadEntries(selectedDate, true)}
              tintColor="#6366f1"
            />
          }
        >
          {totalKcal > 0 && (
            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Total do dia</Text>
              <Text style={styles.totalKcal}>{totalKcal} kcal</Text>
            </View>
          )}

          {PERIODS.map((period) => (
            <DailyPeriodSection
              key={period}
              period={period}
              entries={entriesByPeriod[period]}
              onAdd={handleOpenModal}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
        </ScrollView>
      )}

      <AddFoodModal
        visible={modalVisible}
        period={modalPeriod}
        favorites={favorites}
        onSelect={handleAddFood}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingTop: 12, paddingBottom: 40 },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#6366f1',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  totalLabel: {
    fontSize: 14,
    color: '#c7d2fe',
    fontWeight: '500',
  },
  totalKcal: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '800',
  },
});
