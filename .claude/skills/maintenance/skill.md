---
name: maintenance
description: Executa pipeline de manutenção do food-calc em sequência — traduz alimentos, popula imagens e sincroniza README. Rode após adicionar novos alimentos ou alterar o MEMORY.md.
---

# Manutenção — food-calc

Pipeline automatizado que executa as skills de manutenção em sequência.

## Quando usar

- Após adicionar novos alimentos aos favoritos
- Após implementar features que alteram o MEMORY.md
- Manualmente com `/maintenance`
- Antes de abrir um PR (após `/pre-pr-review`)

## Pipeline (ordem obrigatória)

Execute cada etapa na ordem abaixo. Cada etapa corresponde a uma skill existente.

### 1. Traduzir alimentos (`/translate-food`)

Traduz nomes de alimentos PT-BR → EN no MongoDB (campo `foodEN`).
Necessário antes de popular imagens pois as buscas funcionam melhor em inglês.

**Executar a skill `/translate-food` completa (passos 1-4).**

Se não houver pendentes, pular para a próxima etapa.

### 2. Popular imagens (`/populate-food-images`)

Busca e salva imagens representativas dos alimentos no MongoDB (campo `foodImage`).

**Executar a skill `/populate-food-images` completa (passos 1-4).**

Se não houver pendentes, pular para a próxima etapa.

### 3. Sincronizar README (`/sync-readme`)

Atualiza o README.md para refletir o estado atual do MEMORY.md.

**Executar a skill `/sync-readme` completa.**

Se o MEMORY.md não mudou desde a última sync, pular.

## Resumo ao final

Após executar todas as etapas, reportar:

```
Pipeline de manutenção concluído:
- Traduções: X novos / Y total
- Imagens: X novas / Y total
- README: atualizado / sem alterações
```
