import { useState } from 'react';
import { StockItem } from './types';

/**
 * Arrastar um item para outra categoria. O estado fica na tela porque o arraste cruza seções:
 * o item sai de uma e a outra se destaca enquanto ele passa por cima.
 */
export function useStockDrag(items: StockItem[], onMove: (item: StockItem, category: string) => void) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCat, setDragOverCat] = useState<string | null>(null);

  const end = () => {
    setDraggingId(null);
    setDragOverCat(null);
  };

  return {
    draggingId,
    dragOverCat,
    drop: (e: React.DragEvent, cat: string) => {
      e.preventDefault();
      if (!draggingId) return;
      const item = items.find(i => i._id === draggingId);
      if (item && item.category !== cat) onMove(item, cat);
      end();
    },
    end,
    leave: (e: React.DragEvent) => {
      if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) return;
      setDragOverCat(null);
    },
    over: (e: React.DragEvent, cat: string) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setDragOverCat(cat);
    },
    start: (e: React.DragEvent, id: string) => {
      setDraggingId(id);
      e.dataTransfer.effectAllowed = 'move';
    },
  };
}
