---
name: sync-readme
description: Sincroniza o README.md com o conteúdo do MEMORY.md. Execute sempre que o auto-memory for atualizado.
---

# Sync README

Atualiza o `README.md` na raiz do projeto para refletir o conteúdo atual do `MEMORY.md`.

## Quando executar

- Sempre que o `MEMORY.md` for atualizado (adição, remoção ou edição de seções)
- Pode ser invocado manualmente com `/sync-readme`

## Procedimento

1. Leia o `MEMORY.md` atual
2. Leia o `README.md` atual
3. Compare e identifique o que mudou no memory e não está refletido no README
4. Atualize o README incorporando as mudanças, seguindo estas regras:

## Regras de sincronização

- O README é a versão **pública e formatada** do memory — não é uma cópia literal
- Manter a estrutura e formatação já existentes no README (tabelas, diagramas, blocos de código)
- Preservar conteúdo exclusivo do README que não existe no memory (ex: diagrama de fluxo, interfaces TypeScript, seção de Integrações, Requisitos)
- Adicionar informações novas do memory que ainda não estão no README
- Remover do README informações que foram removidas do memory
- Atualizar no README informações que foram alteradas no memory
- Idioma: Português (BR)
- Não adicionar emojis

## O que NÃO fazer

- Não sobrescrever o README inteiro — fazer edições cirúrgicas
- Não remover seções do README que têm conteúdo além do que está no memory
- Não alterar a ordem das seções existentes sem motivo
