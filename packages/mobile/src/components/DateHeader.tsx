import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { formatDateFull, getTodayDate } from '../utils/date';

interface Props {
  date: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function DateHeader({ date, onPrev, onNext, onToday }: Props) {
  const isToday = date === getTodayDate();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPrev} style={styles.navBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={styles.navText}>‹</Text>
      </TouchableOpacity>

      <View style={styles.center}>
        <Text style={styles.dateLabel}>{formatDateFull(date)}</Text>
        {!isToday && (
          <TouchableOpacity onPress={onToday} style={styles.todayBtn}>
            <Text style={styles.todayText}>Ir para hoje</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        onPress={onNext}
        style={[styles.navBtn, isToday && styles.navBtnDisabled]}
        disabled={isToday}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={[styles.navText, isToday && styles.navTextDisabled]}>›</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  navBtn: {
    width: 36,
    alignItems: 'center',
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navText: {
    fontSize: 28,
    color: '#6366f1',
    lineHeight: 32,
  },
  navTextDisabled: {
    color: '#94a3b8',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  todayBtn: {
    marginTop: 2,
  },
  todayText: {
    fontSize: 12,
    color: '#6366f1',
    fontWeight: '500',
  },
});
