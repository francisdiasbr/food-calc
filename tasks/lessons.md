# Lessons Learned

<!-- Lições capturadas após correções do usuário -->

## Diagnosticar a causa antes de oferecer soluções

**Contexto:** limpeza de redundâncias (ago/2026). Apresentei três opções para resolver o
`nutriScore.ts` duplicado entre front e back. O usuário não escolheu nenhuma — perguntou
**"por que estão duplicados?"**.

**O que estava errado:** eu tinha detectado o sintoma (dois arquivos quase idênticos) e pulado
direto para o menu de soluções, sem investigar a origem. As opções que ofereci eram, por isso,
mais caras do que o problema exigia — cheguei a propor criar um `packages/shared`.

**O que a investigação revelou:** os dois arquivos nasceram no mesmo commit (copy-paste na
criação, não drift) e o front só precisava da cópia por **dois motivos removíveis**: a rota
`calories.ts` não devolvia o campo `nutriScoreGrade`, e havia um fallback para dados legados.
A solução real foi adicionar um campo na resposta da API e rodar um backfill — sem workspace novo.

**Regra:** antes de listar opções para uma duplicação ou inconsistência, rastrear
`git log --reverse` do arquivo e mapear quem consome cada cópia. A causa muda quais opções
sequer fazem sentido apresentar.

**Corolário:** essa mesma investigação me fez corrigir uma conclusão anterior — eu havia
classificado `backfillNutriScore.ts` como script descartável, quando ele era justamente
a peça que eliminava o fallback. Marcar algo como "lixo" também exige saber para que serve.

## Ao extrair código duplicado, migrar todos os call sites na mesma passada

Criei `utils/quantity.ts` a partir das helpers do `FavoritesList`, apliquei nos consumidores
novos (MealForm, RecipeForm, DailyTracker) e **esqueci de migrar o próprio FavoritesList** —
que seguiu com a cópia local. Só apareceu no balanço final, ao contar ocorrências do campo
mal nomeado `API_BASE`.

**Regra:** ao terminar uma extração, contar as ocorrências do padrão antigo no repo inteiro
e exigir zero. A origem da extração é o call site mais fácil de esquecer.

## Verificar na UI, não só no typecheck

O bug do `QtySelect` (`onMenuClose` disparando antes de `onChange`, fazendo todo cancelamento
atropelar a seleção) compila perfeitamente e é invisível em code review. Só apareceu ao dirigir
a tela com Playwright e ver que a mensagem de erro nova nunca renderizava.

**Regra:** mudanças que adicionam estado condicional à UI precisam de verificação no navegador.
`tsc` limpo não é prova de que a tela funciona.
