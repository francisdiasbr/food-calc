import { Meal } from '../../types';
import { useFavorites } from '../../favorites/FavoritesContext';
import {
  CompositionCard, CompositionModal, CompositionStyles as S, IngredientListView, IngredientPicker,
  NutritionTotalCard, SavedToast, useComposition,
} from '../../components/composition';

function MealForm() {
  const { refresh: refreshFavorites } = useFavorites();
  const c = useComposition<Meal>('/api/meals', {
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
            kind="refeição"
            name={meal.name}
            meta={`${meal.ingredients.length} alimento${meal.ingredients.length !== 1 ? 's' : ''}`}
            calories={meal.totalCalories}
            expanded={c.expandedIds.has(meal._id)}
            onToggle={() => c.toggleExpand(meal._id)}
            onEdit={() => c.openEdit(meal)}
            onDelete={() => handleDelete(meal._id)}
          >
            {meal.totalNutrients && meal.totalNutrients.length > 0 && (
              <NutritionTotalCard title="Total da Refeição" calories={meal.totalCalories ?? 0} nutrients={meal.totalNutrients} />
            )}
            <IngredientListView title="Alimentos" ingredients={meal.ingredients} />
          </CompositionCard>
        ))
      )}

      {c.showModal && (
        <CompositionModal
          title={c.editing ? 'Editar Refeição' : 'Nova Refeição'}
          submitLabel={c.saving ? 'Salvando...' : c.editing ? 'Salvar Alterações' : 'Salvar Refeição'}
          submitDisabled={c.saving || c.ingredients.length === 0}
          onClose={c.closeModal}
          onSubmit={handleSubmit}
        >
          <S.FormGroup>
            <label htmlFor="meal-name">Nome da refeição</label>
            <input
              id="meal-name"
              type="text"
              value={c.name}
              onChange={(e) => c.setName(e.target.value)}
              placeholder="Ex: Almoço de domingo"
              required
            />
          </S.FormGroup>

          <IngredientPicker
            label="Alimentos"
            placeholder="Buscar alimento..."
            ingredients={c.ingredients}
            onChange={c.setIngredients}
          />

          {c.totalNutrients.length > 0 && (
            <NutritionTotalCard title="Total da Refeição" calories={Math.round(c.totalCalories)} nutrients={c.totalNutrients} />
          )}
        </CompositionModal>
      )}

      <SavedToast visible={c.toastVisible}>Refeição salva com sucesso!</SavedToast>
    </S.Container>
  );
}

export default MealForm;
