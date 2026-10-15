import { Toast } from '../app/toast';
import { Meal } from './types';
import mealsService from './service/MealsService';
import { useFavorites } from '../favorites/FavoritesContext';
import {
  CompositionCard, CompositionModal, CompositionStyles as S, IngredientListView, IngredientPicker,
  NutritionTotalCard, useComposition,
} from '../component/composition';

function MealForm() {
  const { refresh: refreshFavorites } = useFavorites();
  const c = useComposition<Meal>(mealsService, {
    load: 'Erro ao carregar refeições.',
    save: 'Erro ao salvar refeição.',
  });

  // O backend espelha a refeição como favorito — recarrega a lista depois de gravar
  const handleSubmit = async () => {
    if (!(await c.save())) return;
    refreshFavorites();
    c.closeModal();
  };

  const handleDelete = async (id: string) => {
    if (await c.remove(id)) refreshFavorites();
  };

  return (
    <S.Container>
      {c.error && <S.ErrorText>{c.error}</S.ErrorText>}

      <S.NewButton onClick={c.openNew}>
        + Nova Refeição
      </S.NewButton>

      {c.loading ? (
        <S.EmptyText>Carregando refeições...</S.EmptyText>
      ) : c.items.length === 0 ? (
        <S.EmptyText>Nenhuma refeição salva.</S.EmptyText>
      ) : (
        c.items.map(meal => (
          <CompositionCard
            key={meal._id}
            calories={meal.totalCalories}
            expanded={c.expandedIds.has(meal._id)}
            kind="refeição"
            meta={`${meal.ingredients.length} alimento${meal.ingredients.length !== 1 ? 's' : ''}`}
            name={meal.name}
            onDelete={() => handleDelete(meal._id)}
            onEdit={() => c.openEdit(meal)}
            onToggle={() => c.toggleExpand(meal._id)}
          >
            {meal.totalNutrients && meal.totalNutrients.length > 0 && (
              <NutritionTotalCard calories={meal.totalCalories ?? 0} nutrients={meal.totalNutrients} title="Total da Refeição" />
            )}
            <IngredientListView ingredients={meal.ingredients} title="Alimentos" />
          </CompositionCard>
        ))
      )}

      {c.showModal && (
        <CompositionModal
          onClose={c.closeModal}
          onSubmit={handleSubmit}
          submitDisabled={c.saving || c.ingredients.length === 0}
          submitLabel={c.saving ? 'Salvando...' : c.editing ? 'Salvar Alterações' : 'Salvar Refeição'}
          title={c.editing ? 'Editar Refeição' : 'Nova Refeição'}
        >
          <S.FormGroup>
            <label htmlFor="meal-name">Nome da refeição</label>
            <input
              id="meal-name"
              onChange={(e) => c.setName(e.target.value)}
              placeholder="Ex: Almoço de domingo"
              required
              type="text"
              value={c.name}
            />
          </S.FormGroup>

          <IngredientPicker
            ingredients={c.ingredients}
            label="Alimentos"
            onChange={c.setIngredients}
            placeholder="Buscar alimento..."
          />

          {c.totalNutrients.length > 0 && (
            <NutritionTotalCard calories={Math.round(c.totalCalories)} nutrients={c.totalNutrients} title="Total da Refeição" />
          )}
        </CompositionModal>
      )}

      <Toast severity="success" visible={c.toastVisible}>Refeição salva com sucesso!</Toast>
    </S.Container>
  );
}

export default MealForm;
