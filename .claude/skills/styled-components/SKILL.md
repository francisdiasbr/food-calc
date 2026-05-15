---
name: styled-components
description: Padrões obrigatórios para styled-components no food-calc. Use ao criar ou revisar arquivos styles.ts para garantir consistência.
---

# Styled Components — Padrões do food-calc

## Quando usar

- Ao criar novos componentes com arquivo `styles.ts`
- Ao revisar/refatorar estilos existentes
- Como checklist no `/pre-pr-review` para arquivos `styles.ts`

## Regras obrigatórias

### 1. Ordem alfabética das propriedades CSS

Todas as propriedades CSS dentro de um styled component devem estar em **ordem alfabética**.

```ts
// CORRETO
export const Card = styled.div`
  align-items: center;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  display: flex;
  gap: 16px;
  padding: 20px;
`;

// ERRADO
export const Card = styled.div`
  display: flex;
  padding: 20px;
  background: #fff;
  align-items: center;
  gap: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
`;
```

Propriedades compostas (ex: `border`, `border-radius`, `border-bottom`) seguem a ordem alfabética natural — `border` vem antes de `border-bottom` que vem antes de `border-radius`.

### 2. Transient props com prefixo `$`

Props passadas para styled components que não devem ir para o DOM usam prefixo `$`.

```ts
// CORRETO
export const Tab = styled.button<{ $active?: boolean }>`
  color: ${props => props.$active ? '#1a1a1a' : '#999'};
`;

// ERRADO
export const Tab = styled.button<{ active?: boolean }>`
  color: ${props => props.active ? '#1a1a1a' : '#999'};
`;
```

### 3. Organização do arquivo

1. `import styled from 'styled-components';` no topo
2. Constantes de cores/tokens logo após o import (se houver)
3. Componentes agrupados por seção semântica, separados por comentários `/* --- Nome da Seção --- */`
4. Ordem dos componentes: do mais externo (container/layout) para o mais interno (detalhes/ícones)

```ts
import styled from 'styled-components';

const PRIMARY = '#6366f1';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

/* --- Header --- */

export const Header = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
`;

export const Title = styled.h3`
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;
```

### 4. Ordem interna de um styled component

Dentro de cada bloco de template literal, seguir esta ordem:

1. Propriedades CSS (ordem alfabética)
2. Pseudo-classes (`&:hover`, `&:focus`, `&:disabled`) — ordem alfabética entre si
3. Pseudo-elementos (`&::before`, `&::after`)
4. Seletores filhos (`& > div`, `.classe-filha`)
5. Media queries (`@media`)

```ts
export const Button = styled.button`
  background: #6366f1;
  border: none;
  color: white;
  cursor: pointer;
  padding: 10px 24px;
  transition: opacity 0.2s;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  @media (max-width: 600px) {
    padding: 8px 16px;
  }
`;
```

### 5. Padrões visuais do projeto

Reutilizar os tokens visuais existentes:

- **Cores primárias:** `#6366f1` (primary), `#4f46e5` (primary dark)
- **Texto:** `#1e293b` (principal), `#475569` (secundário), `#64748b` (terciário), `#94a3b8` (muted)
- **Bordas:** `#e2e8f0` (padrão), `#f1f5f9` (sutil)
- **Backgrounds:** `#fff` (card), `#f8fafc` (página), `#f1f5f9` (inativo)
- **Border-radius:** `12px` (cards/seções), `8px` (inputs/botões), `4px` (badges), `20px` (pills)
- **Shadows:** `0 1px 3px rgba(0, 0, 0, 0.06)` (cards)
- **Gradiente primário:** `linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)`
- **Font-size:** `1.1rem` (section title), `0.9rem` (body), `0.85rem` (label), `0.8rem` (small), `0.75rem` (caption)

### 6. Nomes dos componentes

- PascalCase, descritivos e sem abreviações obscuras
- Prefixar com o nome da seção quando necessário (ex: `ChartTitle`, `ChartToggle`)
- Exportar sempre como `export const`

## Execução

Ao rodar esta skill, verificar todos os arquivos `styles.ts` alterados no diff e reportar:

```bash
git diff --name-only origin/main...HEAD | grep 'styles\.ts$'
```

Para cada arquivo, checar:
1. Propriedades CSS em ordem alfabética
2. Transient props com `$`
3. Comentários de seção presentes
4. Tokens visuais consistentes com o padrão
5. Ordem interna (props > pseudo-classes > pseudo-elements > filhos > media queries)

Reportar violações com arquivo, componente e correção sugerida.
