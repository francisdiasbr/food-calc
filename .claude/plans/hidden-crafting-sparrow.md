# Autocomplete com Edamam Food Database API

## Contexto
Integrar autocomplete no input de alimento usando a Edamam Food Database API. Conforme o usuário digita, sugestões aparecem num dropdown abaixo do input. Ao selecionar, preenche o input e dispara a busca nutricional.

## Arquivos a criar
- `packages/backend/src/routes/autocomplete.ts` — rota `GET /api/autocomplete?q=...` que chama a Edamam Food Database API e retorna lista simplificada de labels

## Arquivos a modificar
- `packages/backend/src/index.ts` — registrar rota `/api/autocomplete`
- `packages/frontend/src/components/NutritionLookup/index.tsx` — estado de sugestões, fetch debounced, dropdown, seleção
- `packages/frontend/src/components/NutritionLookup/styles.ts` — styled components do dropdown

## Fluxo

### Backend — `autocomplete.ts`
1. `GET /api/autocomplete?q=ban` → chama `https://api.edamam.com/api/food-database/v2/parser?ingr=ban&app_id=...&app_key=...`
2. Extrai `hints[].food.label` da resposta
3. Remove duplicatas, limita a 8 resultados
4. Retorna `string[]` — ex: `["Banana", "Banana Bread", "Banana Chips"]`
5. Usa as mesmas credenciais `EDAMAM_APP_ID` / `EDAMAM_APP_KEY` (a Food Database API aceita as mesmas credenciais do mesmo app)

### Frontend — `NutritionLookup`
1. Novo estado `suggestions: string[]` e `showSuggestions: boolean`
2. `useEffect` com debounce de 300ms no `food` — quando `food.length >= 2`, faz GET em `/api/autocomplete?q=food`
3. Dropdown absoluto abaixo do `InputWrapper`, mostra lista de sugestões
4. Click numa sugestão → `setFood(suggestion)`, fecha dropdown, dispara `fetchNutrition(suggestion)`
5. Fechar dropdown ao clicar fora (blur) ou ao pressionar Escape
6. Debounce implementado com `setTimeout`/`clearTimeout` (sem lib externa)

### Styled components
- `SuggestionsDropdown` — container absoluto, borda, sombra, z-index, max-height com scroll
- `SuggestionItem` — item com hover highlight

## Verificação
- Digitar "ban" → dropdown aparece com sugestões como "Banana", "Banana Bread"
- Clicar em "Banana" → input preenchido, dropdown fecha, busca nutricional dispara
- Digitar menos de 2 chars → sem sugestões
- Pressionar Escape → dropdown fecha
- TypeScript compila sem erros
