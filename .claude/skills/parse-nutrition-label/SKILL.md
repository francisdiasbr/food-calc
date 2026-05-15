---
name: parse-nutrition-label
description: Lê fotos de tabelas nutricionais salvas em input/input_images/, extrai os dados com visão e envia ao backend para preencher o formulário Manual automaticamente.
---

# Parse Nutrition Label — food-calc

O usuário fotografou uma tabela nutricional no app. As imagens ficam em `input/input_images/`. O Claude Code lê cada uma, extrai os dados nutricionais e envia ao backend.

## Passo 1 — Listar imagens pendentes

```bash
ls input/input_images/
```

Se a pasta estiver vazia, informar ao usuário que não há fotos aguardando processamento.

Os arquivos têm o formato `food-calc-label-{id}.{ext}`. O `{id}` é necessário para submeter o resultado.

## Passo 2 — Ler cada imagem

Para cada arquivo encontrado, usar a ferramenta Read para visualizá-lo.

A imagem pode conter a tabela nutricional, a embalagem do produto e a lista de ingredientes. Extrair com precisão:

- **Nome do produto** (campo `food`) — nome do alimento/produto, ou string vazia se não visível
- **Porção/quantidade** (campo `quantity`) — ex: `"100g"`, `"1 unidade (45g)"`, `"200ml"`
- **Ingredientes** (campo `composition`) — texto completo da lista de ingredientes se visível, caso contrário omitir
- **Nutrientes** — mapear todos os valores visíveis para as chaves abaixo

### Mapeamento de chaves

| Chave          | Rótulo PT / EN                                    | Unidade |
|----------------|---------------------------------------------------|---------|
| `calories`     | Calorias / Valor Energético (kcal)                | kcal    |
| `water`        | Água / Water                                      | g       |
| `protein`      | Proteínas / Protein                               | g       |
| `carbs`        | Carboidratos / Total Carbohydrate                 | g       |
| `netCarbs`     | Carboidratos Líquidos / Net Carbs                 | g       |
| `fiber`        | Fibra Alimentar / Dietary Fiber                   | g       |
| `sugar`        | Açúcares / Sugars                                 | g       |
| `addedSugar`   | Açúcar Adicionado / Added Sugars                  | g       |
| `sugarAlcohol` | Álcool de Açúcar / Sugar Alcohol                  | g       |
| `fat`          | Gorduras Totais / Total Fat                       | g       |
| `saturatedFat` | Gorduras Saturadas / Saturated Fat                | g       |
| `transFat`     | Gorduras Trans / Trans Fat                        | g       |
| `monoFat`      | Gordura Monoinsaturada / Monounsaturated Fat      | g       |
| `polyFat`      | Gordura Poli-insaturada / Polyunsaturated Fat     | g       |
| `cholesterol`  | Colesterol / Cholesterol                          | mg      |
| `sodium`       | Sódio / Sodium                                    | mg      |
| `vitaminA`     | Vitamina A / Vitamin A                            | mcg     |
| `vitaminB1`    | Vitamina B1 / Tiamina / Thiamin                   | mg      |
| `vitaminB2`    | Vitamina B2 / Riboflavina / Riboflavin            | mg      |
| `vitaminB3`    | Vitamina B3 / Niacina / Niacin                    | mg      |
| `vitaminB6`    | Vitamina B6 / Vitamin B6                          | mg      |
| `vitaminB12`   | Vitamina B12 / Vitamin B12                        | mcg     |
| `vitaminC`     | Vitamina C / Vitamin C                            | mg      |
| `vitaminD`     | Vitamina D / Vitamin D                            | mcg     |
| `vitaminE`     | Vitamina E / Vitamin E                            | mg      |
| `vitaminK`     | Vitamina K / Vitamin K                            | mcg     |
| `folate`       | Folato / Folate                                   | mcg     |
| `calcium`      | Cálcio / Calcium                                  | mg      |
| `iron`         | Ferro / Iron                                      | mg      |
| `magnesium`    | Magnésio / Magnesium                              | mg      |
| `potassium`    | Potássio / Potassium                              | mg      |
| `zinc`         | Zinco / Zinc                                      | mg      |
| `selenium`     | Selênio / Selenium                                | mcg     |

Regras:
- Usar `0` para nutrientes não visíveis no rótulo
- Valores numéricos (não strings)
- Converter kJ → kcal se necessário (÷ 4.184)

## Passo 3 — Buscar imagem do produto (se aplicável)

Se a foto contiver a embalagem, logo ou branding do produto (marca visível além da tabela nutricional), buscar uma imagem de boa qualidade do produto via WebSearch.

Queries sugeridas (tentar em ordem até encontrar):
1. `"{marca} {sabor/variante}" embalagem PNG`
2. `"{nome completo do produto}" product image`
3. `site:pepsico.com.br OR site:nestle.com.br OR site:unilever.com.br "{produto}"`

Usar a **URL direta** da imagem (`.jpg`, `.png`, `.webp`). Preferir:
- Imagem da embalagem oficial em fundo branco ou transparente
- Resolução adequada (não miniaturas)
- URL estável (evitar CDNs com tokens de expiração)

Se não encontrar URL direta adequada, ou se a foto for apenas a tabela nutricional sem branding identificável, omitir o campo `foodImage`.

## Passo 4 — Enviar resultado

Extrair o `{id}` do nome do arquivo (ex: `food-calc-label-1778340634144-phgajf.png` → id = `1778340634144-phgajf`).

```bash
curl -s -X POST http://localhost:3001/api/parse-nutrition-label/{id}/result \
  -H "Content-Type: application/json" \
  -d '{
    "food": "Nome do produto",
    "quantity": "100g",
    "composition": "Lista completa de ingredientes extraída da imagem",
    "foodImage": "https://url-da-imagem-do-produto.jpg",
    "nutrients": {
      "calories": 250,
      "protein": 8.5,
      "carbs": 30,
      "fat": 12
    }
  }'
```

- Incluir **apenas nutrientes com valor > 0**
- Incluir `composition` somente se a lista de ingredientes estiver visível na foto
- Incluir `foodImage` somente se encontrou URL válida de imagem do produto

## Passo 5 — Confirmar

Após enviar todos os resultados, informar:
- Nome e porção de cada alimento identificado
- Macros principais (calorias, proteína, carbs, gordura)
- O formulário Manual no app está pré-preenchido aguardando revisão

## Notas

- O app faz polling a cada 2s — o formulário abre automaticamente ao receber o resultado
- O backend apaga o arquivo de imagem após entregar o resultado ao frontend
- Processar todos os arquivos encontrados em sequência
