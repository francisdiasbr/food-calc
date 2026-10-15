// Peças compartilhadas pelas telas de Refeições e Receitas; cada uma em components/<Nome>/
import * as S from './styles';

export { CompositionCard } from './components/CompositionCard';
export { CompositionModal } from './components/CompositionModal';
export { IngredientListView } from './components/IngredientListView';
export { IngredientPicker } from './components/IngredientPicker';
export { NutritionTotalCard } from './components/NutritionTotalCard';
export { SavedToast } from './components/SavedToast';
export { useComposition } from './useComposition';
export type { Composition } from './useComposition';

/** Estilos comuns às duas telas (container, botão de nova, grupos do formulário, textos de estado). */
export { S as CompositionStyles };
