---
name: review
description: Review de código morto e melhorias. Remove exports/imports/variáveis/rotas/styled-components não usados e propõe simplificações nas funções. Aceita escopo opcional (ex. /review corpo, /review DailyTracker).
---

# Review — Código Morto & Melhorias

Review focado em limpeza e qualidade. Diferente do `/pre-pr-review` (que valida um diff para PR), este review analisa o estado atual do código em busca de peso morto e oportunidades de melhoria.

## Quando usar

- Após remover uma feature ou refatorar
- Quando sentir que um módulo acumulou cruft
- Periodicamente como higiene de código
- Quando o usuário pedir `/review` seguido de um escopo (ex: `/review corpo`)

## Passo 1 — Determinar escopo

Se o usuário passou um argumento (ex: `/review corpo`, `/review DailyTracker`), focar apenas nos arquivos relacionados a esse módulo (componente + rota + model).

Se nenhum argumento foi passado, analisar todos os arquivos alterados na sessão atual:

```bash
git diff --name-only HEAD~5..HEAD
```

Se não houver alterações recentes, pedir ao usuário para especificar o escopo.

## Passo 2 — Detectar código morto

Para cada arquivo no escopo, verificar sistematicamente:

### A) Exports não utilizados

Para cada `export` de um arquivo, buscar se é importado em algum lugar:

```bash
# Para cada export encontrado, verificar uso no projeto
grep -r "NomeDoExport" packages/ --include="*.ts" --include="*.tsx" -l
```

Reportar exports que só aparecem no próprio arquivo de definição.

### B) Imports não utilizados

Verificar se cada símbolo importado é referenciado no corpo do arquivo.

### C) Variáveis, constantes e funções não usadas

Identificar declarações (`const`, `let`, `function`, `interface`, `type`) que não são referenciadas no restante do arquivo nem exportadas.

### D) Styled-components não usados

Para arquivos `styles.ts`, verificar se cada componente exportado é usado no `index.tsx` correspondente:

```bash
# Listar exports do styles.ts
grep "^export const" packages/frontend/src/components/NomeDoComponente/styles.ts

# Verificar quais são usados no index.tsx
grep "S\." packages/frontend/src/components/NomeDoComponente/index.tsx
```

### E) Rotas de backend não chamadas

Para cada rota definida (`router.get`, `router.post`, `router.patch`, `router.delete`), verificar se o frontend faz fetch para esse endpoint:

```bash
grep -r "api/endpoint" packages/frontend/ --include="*.ts" --include="*.tsx"
```

Rotas usadas apenas via curl/scripts externos devem ser sinalizadas mas não removidas — marcar como "apenas uso externo".

### F) Campos de Model não usados

Para cada campo de um Mongoose schema, verificar se é referenciado em rotas, frontend ou queries.

### G) Interfaces/types com campos não usados

Verificar se todos os campos de interfaces são lidos ou escritos em algum lugar.

## Passo 3 — Propor melhorias nas funções

Para cada função no escopo, avaliar:

### A) Simplificação

- Função faz mais de uma coisa? Pode ser quebrada?
- Lógica condicional complexa que pode ser simplificada?
- Loops que podem usar `.map`, `.filter`, `.reduce`?
- Early returns que eliminariam nesting?

### B) Duplicação

- Lógica repetida entre funções/componentes que deveria ser extraída?
- Padrões de fetch/error handling duplicados?
- Cálculos ou transformações repetidas?

### C) Naming

- Nomes de variáveis/funções que não comunicam a intenção?
- Abreviações obscuras?
- Nomes genéricos (`data`, `item`, `result`) que poderiam ser específicos?

### D) Robustez

- Valores que podem ser `null`/`undefined` sem tratamento?
- Operações que assumem formato de dados sem validar?

## Passo 4 — Executar correções

**Importante:** após identificar os problemas, corrigir automaticamente tudo que for seguro:

1. **Remover** código morto (exports, imports, variáveis, styled-components, campos de interface)
2. **Aplicar** simplificações óbvias (early returns, nomes melhores)
3. **Não alterar** comportamento funcional — apenas limpeza

Após cada remoção, verificar que compila:

```bash
npx tsc --noEmit -p packages/backend/tsconfig.json
npx tsc --noEmit -p packages/frontend/tsconfig.json
```

## Passo 5 — Output

Retornar no formato:

```
🗑️ Código removido
- **arquivo:linha** — O que foi removido e por quê

✨ Melhorias aplicadas
- **arquivo:função** — O que mudou e por quê

💡 Melhorias sugeridas (não aplicadas)
- **arquivo:função** — Sugestão + razão (requer decisão do usuário)

📊 Resumo
- X exports removidos
- X imports removidos
- X styled-components removidos
- X campos de interface removidos
- X funções simplificadas
```

## Restrições

- Nunca remover código que tenha uso externo (curl, scripts, seeds) sem confirmar
- Nunca alterar lógica de negócio — apenas limpeza e simplificação
- Se uma remoção for ambígua, perguntar antes de agir
- Verificar compilação após cada batch de remoções
