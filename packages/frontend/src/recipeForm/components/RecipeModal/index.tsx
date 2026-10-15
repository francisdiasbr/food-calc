import { useRef } from 'react';
import { compressImage } from '../../../app/util/compressImage';
import { CompositionModal, CompositionStyles as C, IngredientPicker, useComposition } from '../../../component/composition';
import CustomSelect from '../../../component/CustomSelect';
import * as S from './styles';
import { Recipe } from '../../types';
import { RecipeFields } from '../../useRecipeFields';

interface Props {
  categories: string[];
  composition: ReturnType<typeof useComposition<Recipe>>;
  fields: RecipeFields;
  onClose: () => void;
  onSubmit: () => void;
}

/** Modal de criar/editar receita: nome, categoria, ingredientes, porções, preparo, link e foto. */
export function RecipeModal({ categories, composition: c, fields, onClose, onSubmit }: Props) {
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      fields.setImage(await compressImage(file));
    } catch {
      c.setError('Erro ao carregar imagem.');
    }
  };

  return (
    <CompositionModal
      onClose={onClose}
      onSubmit={onSubmit}
      submitDisabled={c.saving || c.ingredients.length === 0}
      submitLabel={c.saving ? 'Salvando...' : c.editing ? 'Salvar Alterações' : 'Salvar Receita'}
      title={c.editing ? 'Editar Receita' : 'Nova Receita'}
    >
      <C.FormGroup>
        <label htmlFor="recipe-name">Nome da receita</label>
        <input
          id="recipe-name"
          onChange={(e) => c.setName(e.target.value)}
          placeholder="Ex: Bolo de cenoura"
          required
          type="text"
          value={c.name}
        />
      </C.FormGroup>

      <C.FormGroup>
        <label htmlFor="recipe-category">Categoria</label>
        <CustomSelect
          id="recipe-category"
          onChange={fields.setCategory}
          options={categories.map(cat => ({ label: cat, value: cat }))}
          placeholder="Sem categoria"
          value={fields.category}
        />
      </C.FormGroup>

      <IngredientPicker
        ingredients={c.ingredients}
        label="Ingredientes"
        onChange={c.setIngredients}
        placeholder="Buscar alimento para adicionar..."
      />

      <C.FormGroup>
        <label htmlFor="recipe-servings">Porções</label>
        <input
          id="recipe-servings"
          min={1}
          onChange={(e) => fields.setServings(Math.max(1, parseInt(e.target.value) || 1))}
          style={{ width: 80 }}
          type="number"
          value={fields.servings}
        />
      </C.FormGroup>

      <C.FormGroup>
        <label htmlFor="recipe-instructions">Modo de preparo</label>
        <textarea
          id="recipe-instructions"
          onChange={(e) => fields.setInstructions(e.target.value)}
          placeholder="Descreva o passo a passo..."
          value={fields.instructions}
        />
      </C.FormGroup>

      <C.FormGroup>
        <label htmlFor="recipe-url">Link</label>
        <input
          id="recipe-url"
          onChange={(e) => fields.setUrl(e.target.value)}
          placeholder="https://youtube.com/watch?v=..."
          type="url"
          value={fields.url}
        />
      </C.FormGroup>

      <C.FormGroup>
        <label>Foto</label>
        <input
          ref={imageInputRef}
          accept="image/*"
          onChange={handleImageSelect}
          style={{ display: 'none' }}
          type="file"
        />
        {fields.image ? (
          <S.ImagePreview>
            <S.ImagePreviewImage alt={c.name || 'Foto da receita'} src={fields.image} />
            <S.ImagePreviewRemoveButton onClick={() => fields.setImage(null)} title="Remover foto" type="button">
              &times;
            </S.ImagePreviewRemoveButton>
          </S.ImagePreview>
        ) : (
          <S.ImagePickerButton onClick={() => imageInputRef.current?.click()} type="button">
            + Adicionar foto
          </S.ImagePickerButton>
        )}
      </C.FormGroup>
    </CompositionModal>
  );
}
