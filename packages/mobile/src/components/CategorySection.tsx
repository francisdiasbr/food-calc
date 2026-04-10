import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getCategoryColors } from '../constants/categories';

interface Props {
  title: string;
  count: number;
}

export function CategorySectionHeader({ title, count }: Props) {
  const colors = getCategoryColors(title);

  return (
    <View style={[styles.header, { backgroundColor: colors.bg }]}>
      <View style={[styles.dot, { backgroundColor: colors.accent }]} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.count, { color: colors.accent }]}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  title: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
  },
});
