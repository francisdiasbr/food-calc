import { describe, expect, it } from 'vitest';
import { expandedSectionsFrom, fieldsFrom, nutrientValuesFrom, toNutrients } from '../form';

describe('fieldsFrom', () => {
  it('começa vazio sem foto', () => {
    expect(fieldsFrom()).toEqual({ brand: '', category: '', composition: '', food: '', quantity: '' });
  });

  it('da foto, a composição marca o produto como Industrializado', () => {
    expect(fieldsFrom({ composition: 'farinha, açúcar', food: 'Biscoito', quantity: '30g' }))
      .toMatchObject({ category: 'Industrializado', food: 'Biscoito', quantity: '30g' });
  });
});

describe('nutrientValuesFrom e expandedSectionsFrom', () => {
  const photo = { nutrients: { calcium: 15, calories: 140, protein: 0 } };

  it('converte os valores em texto e descarta os zeros', () => {
    expect(nutrientValuesFrom(photo)).toEqual({ calcium: '15', calories: '140' });
  });

  it('abre Macronutrientes e as seções que trouxeram valores', () => {
    expect([...expandedSectionsFrom(photo)].sort()).toEqual(['Macronutrientes', 'Minerais']);
    expect([...expandedSectionsFrom()]).toEqual(['Macronutrientes']);
  });
});

describe('toNutrients', () => {
  it('inclui todos os nutrientes conhecidos, aceita vírgula e trata vazio como zero', () => {
    const nutrients = toNutrients({ calories: '150', protein: '4,5' });
    expect(nutrients.find(n => n.key === 'calories')!.value).toBe(150);
    expect(nutrients.find(n => n.key === 'protein')!.value).toBe(4.5);
    expect(nutrients.find(n => n.key === 'fat')!.value).toBe(0);
  });
});
