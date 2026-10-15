import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { useOffline } from '../app/hooks/useOffline';
import { useToast } from '../app/toast';
import { todayISO } from '../app/util/date';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../nutrition/quantity';
import dailyMealsService from './service/DailyMealsService';
import { DailyMealEntry, type Period, SuggestionItem } from './types';
import { useFoodSuggestions } from './useFoodSuggestions';
import { getWeekWindow, WeekDay } from './week';

export type ViewMode = 'dia' | 'semana';

interface DailyTrackerContextValue {
  /** Lança uma opção do autocomplete numa célula (data + período). */
  add: (date: string, period: Period, item: SuggestionItem) => Promise<void>;
  /** Copia (ou move, com `move`) lançamentos para outra célula; devolve se deu certo. */
  copyOrMove: (targets: DailyMealEntry[], date: string, period: Period, move: boolean) => Promise<boolean>;
  entries: DailyMealEntry[];
  loading: boolean;
  /** Edição de quantidade: um lançamento por vez, em qualquer das visões. */
  qty: {
    cancel: () => void;
    editingId: string | null;
    error: string | null;
    start: (id: string) => void;
    submit: (entry: DailyMealEntry, qty: string) => Promise<void>;
  };
  /** Remove um lançamento; devolve se deu certo. */
  remove: (id: string) => Promise<boolean>;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  setViewMode: (mode: ViewMode) => void;
  suggestions: SuggestionItem[];
  today: string;
  viewMode: ViewMode;
  weekDays: WeekDay[];
  weekEnd: string;
  weekStart: string;
}

const DailyTrackerContext = createContext<DailyTrackerContextValue | null>(null);

/** Estado do Planner compartilhado pela visão do dia e pela grade semanal. */
export function DailyTrackerProvider({ children }: { children: ReactNode }) {
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [viewMode, setViewMode] = useState<ViewMode>('semana');
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const suggestions = useFoodSuggestions();
  const toast = useToast();
  const { pending } = useOffline();

  const today = todayISO();
  const weekDays = useMemo(() => getWeekWindow(selectedDate, today), [selectedDate, today]);
  const weekStart = weekDays[0].dateStr;
  const weekEnd = weekDays[6].dateStr;

  // Busca a semana visível inteira; a visão diária filtra a data selecionada
  const { data: entries, loading, retry: reloadEntries, setData: setEntries } = useLoadData({
    deps: [weekStart, weekEnd],
    initial: [] as DailyMealEntry[],
    loadData: () => dailyMealsService.load(weekStart, weekEnd),
  });

  // Fila esvaziada: os lançamentos provisórios viraram registros do servidor — recarrega
  const hadPending = useRef(false);
  useEffect(() => {
    if (pending > 0) hadPending.current = true;
    else if (hadPending.current) {
      hadPending.current = false;
      reloadEntries();
    }
  }, [pending, reloadEntries]);

  const add = async (date: string, period: Period, item: SuggestionItem) => {
    if (item.nutrients.length === 0) return;
    try {
      const saved = await dailyMealsService.saveSuggestion(item, date, period);
      setEntries(prev => [...prev, saved]);
    } catch {
      toast.error('Não foi possível lançar o alimento.');
    }
  };

  const remove = async (id: string) => {
    try {
      await dailyMealsService.deleteEntry(id);
      setEntries(prev => prev.filter(e => e._id !== id));
      return true;
    } catch {
      toast.error('Não foi possível remover o lançamento.');
      return false;
    }
  };

  const copyOrMove = async (targets: DailyMealEntry[], date: string, period: Period, move: boolean) => {
    try {
      if (move) {
        // Mover é atualizar a data/período do próprio documento, não recriá-lo
        const moved = await dailyMealsService.moveMany(targets.map(e => e._id), date, period);
        const byId = new Map(moved.map(e => [e._id, e]));
        setEntries(prev => prev.map(e => byId.get(e._id) ?? e));
      } else {
        const created = await dailyMealsService.saveCopies(targets, date, period);
        setEntries(prev => [...prev, ...created]);
      }
      return true;
    } catch {
      toast.error(move ? 'Não foi possível mover os lançamentos.' : 'Não foi possível copiar os lançamentos.');
      return false;
    }
  };

  const qty = {
    cancel: () => {
      setEditingQtyId(null);
      setQtyError(null);
    },
    editingId: editingQtyId,
    error: qtyError,
    start: (id: string) => {
      setEditingQtyId(id);
      setQtyError(null);
    },
    submit: async (entry: DailyMealEntry, value: string) => {
      const newQty = value.trim();
      if (!newQty || newQty === entry.quantity) {
        setEditingQtyId(null);
        return;
      }
      const ratio = calcRatio(entry.quantity, newQty);
      if (ratio === 'incompatible') {
        setQtyError(incompatibleQuantityMessage(entry.quantity, newQty));
        return;
      }
      setQtyError(null);
      const nutrients = ratio ? scaleNutrients(entry.nutrients, ratio) : entry.nutrients;
      try {
        const updated = await dailyMealsService.updateEntry(entry._id, { nutrients, quantity: newQty });
        // Sem rede a fila devolve só os campos enviados; mesclar vale para os dois casos
        setEntries(prev => prev.map(e => e._id === entry._id ? { ...e, ...updated } : e));
      } catch {
        toast.error('Não foi possível alterar a quantidade.');
      } finally {
        setEditingQtyId(null);
      }
    },
  };

  const value: DailyTrackerContextValue = {
    add, copyOrMove, entries, loading, qty, remove, selectedDate, setSelectedDate, setViewMode, suggestions,
    today, viewMode, weekDays, weekEnd, weekStart,
  };
  return <DailyTrackerContext.Provider value={value}>{children}</DailyTrackerContext.Provider>;
}

export function useDailyTracker(): DailyTrackerContextValue {
  const ctx = useContext(DailyTrackerContext);
  if (!ctx) throw new Error('useDailyTracker fora do DailyTrackerProvider');
  return ctx;
}
