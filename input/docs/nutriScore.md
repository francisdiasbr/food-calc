# Índice de Densidade Nutricional (IND)

## Conceito

O IND (Índice de Densidade Nutricional) é um score que mede a concentração de vitaminas e minerais em relação às calorias de um alimento. Quanto maior o score, mais nutritivo o alimento é por caloria consumida.

A lógica é baseada no modelo ANDI (Aggregate Nutrient Density Index): alimentos ricos em micronutrientes e pobres em calorias recebem scores mais altos.

## Fórmula

```
IND = (Soma dos %IDR dos nutrientes-chave / kcal) × 100
```

## Nutrientes utilizados (7 no total)

| Nutriente   | Key no sistema | IDR referência |
|-------------|----------------|----------------|
| Vitamina A  | vitaminA        | 900 mcg        |
| Vitamina C  | vitaminC        | 90 mg          |
| Cálcio      | calcium         | 1000 mg        |
| Ferro       | iron            | 18 mg          |
| Magnésio    | magnesium       | 400 mg         |
| Fibra       | fiber           | 25 g           |
| Potássio    | potassium       | 3500 mg        |

## Exemplos de resultados esperados

| Alimento              | IND aproximado |
|-----------------------|----------------|
| Couve / Espinafre     | 600 – 1200     |
| Brócolis / Cenoura    | 300 – 400      |
| Morango / Laranja     | 100 – 200      |
| Banana / Abacate      | 40 – 80        |
| Pão branco / Arroz    | 5 – 20         |
| Açúcar / Doces        | 0 – 5          |

## Propriedades

- **Invariante à porção**: o score é o mesmo independentemente da quantidade registrada, pois numerador e denominador escalam linearmente com o peso.
- **Caso especial**: se kcal = 0 (ex: água), o IND retorna a soma dos %IDR sem divisão.
- **Precisão**: arredondado para 1 casa decimal.

## Armazenamento

- Campo `nutriScore` no model `FavoriteFood` (MongoDB)
- Calculado no backend ao salvar um favorito
- Disponível no response de `GET /api/favorites`
- Calculado no frontend para resultados de busca (não persistido no cache)

## Script de backfill

Para recalcular o IND de todos os favoritos já cadastrados:

```bash
npx tsx packages/backend/src/scripts/backfillNutriScore.ts
```
