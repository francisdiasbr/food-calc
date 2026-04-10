import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchBar } from './SearchBar';
import type { FavoriteEntry, Period } from '../types';

const PERIOD_LABEL: Record<Period, string> = {
  manha: 'Manhã',
  almoco: 'Almoço',
  tarde: 'Tarde',
  noite: 'Noite',
};

interface Props {
  visible: boolean;
  period: Period;
  favorites: FavoriteEntry[];
  onSelect: (item: FavoriteEntry) => Promise<void>;
  onClose: () => void;
}

export function AddFoodModal({ visible, period, favorites, onSelect, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return favorites.slice(0, 50);
    const q = query.toLowerCase();
    return favorites.filter((f) => f.food.toLowerCase().includes(q)).slice(0, 50);
  }, [favorites, query]);

  async function handleSelect(item: FavoriteEntry) {
    if (adding) return;
    setAdding(item._id);
    try {
      await onSelect(item);
      // onSelect is responsible for closing the modal;
      // only reset query if modal is still mounted (visible)
      setQuery('');
    } catch {
      // keep modal open on error
    } finally {
      setAdding(null);
    }
  }

  function handleClose() {
    setQuery('');
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Adicionar em {PERIOD_LABEL[period]}</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Fechar</Text>
          </TouchableOpacity>
        </View>

        <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar nos favoritos..." />

        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isAdding = adding === item._id;
            const kcalNutrient = item.nutrients.find((n) => n.key === 'ENERC_KCAL');
            const kcal = kcalNutrient ? Math.round(kcalNutrient.value) : null;

            return (
              <TouchableOpacity
                style={styles.item}
                onPress={() => void handleSelect(item)}
                disabled={isAdding}
                activeOpacity={0.7}
              >
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.food}
                  </Text>
                  <Text style={styles.itemQty}>{item.quantity}</Text>
                </View>
                {isAdding ? (
                  <ActivityIndicator size="small" color="#6366f1" />
                ) : (
                  kcal !== null && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{kcal} kcal</Text>
                    </View>
                  )
                )}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Nenhum alimento encontrado.</Text>
            </View>
          }
          contentContainerStyle={styles.list}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  closeBtn: { padding: 4 },
  closeText: { fontSize: 15, color: '#6366f1', fontWeight: '500' },
  list: { paddingBottom: 32 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  itemInfo: { flex: 1, marginRight: 8 },
  itemName: { fontSize: 15, fontWeight: '500', color: '#1e293b' },
  itemQty: { fontSize: 13, color: '#64748b', marginTop: 2, fontStyle: 'italic' },
  badge: {
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#2563eb' },
  empty: { padding: 32, alignItems: 'center' },
  emptyText: { fontSize: 14, color: '#94a3b8' },
});
