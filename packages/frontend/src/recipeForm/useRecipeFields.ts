import { useState } from 'react';
import { Recipe } from './types';

/** Campos próprios da receita no modal (o resto — nome e ingredientes — vem de useComposition). */
export function useRecipeFields() {
  const [category, setCategory] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [instructions, setInstructions] = useState('');
  const [servings, setServings] = useState(1);
  const [url, setUrl] = useState('');

  /** Vazios ao fechar, preenchidos com a receita ao editar. */
  const fill = (recipe?: Recipe) => {
    setCategory(recipe?.category || '');
    setImage(recipe?.image || null);
    setInstructions(recipe?.instructions || '');
    setServings(recipe?.servings || 1);
    setUrl(recipe?.url || '');
  };

  /** O que vai junto do nome e dos ingredientes ao gravar. */
  const extra = () => ({
    category: category || undefined,
    image,
    instructions: instructions.trim(),
    servings,
    url: url.trim() || undefined,
  });

  return { category, extra, fill, image, instructions, servings, setCategory, setImage, setInstructions, setServings, setUrl, url };
}

export type RecipeFields = ReturnType<typeof useRecipeFields>;
