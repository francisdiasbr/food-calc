# food-calc — Instruções para o Claude Code

## Workflow Orchestration

### 1. Plan Mode Default
- Entrar em plan mode para qualquer tarefa não-trivial (3+ passos ou decisões arquiteturais)
- Se algo sair do esperado, PARAR e re-planejar imediatamente — não continuar empurrando
- Usar plan mode para passos de verificação, não apenas para construção
- Escrever specs detalhadas antes de começar para reduzir ambiguidade

### 2. Subagent Strategy
- Usar subagents liberalmente para manter o contexto principal limpo
- Delegar pesquisa, exploração e análise paralela para subagents
- Para problemas complexos, usar mais subagents em paralelo
- Uma tarefa por subagent para execução focada

### 3. Self-Improvement Loop
- Após QUALQUER correção do usuário: atualizar `tasks/lessons.md` com o padrão
- Escrever regras para si mesmo que previnam o mesmo erro
- Iterar nessas lições até a taxa de erros cair
- Revisar lições no início da sessão para o projeto relevante

### 4. Verification Before Done
- Nunca marcar uma tarefa como completa sem provar que funciona
- Comparar comportamento entre main e suas mudanças quando relevante
- Perguntar a si mesmo: "Um engenheiro sênior aprovaria isso?"
- Rodar testes, checar logs, demonstrar corretude

### 5. Demand Elegance (Balanced)
- Para mudanças não-triviais: pausar e perguntar "existe uma forma mais elegante?"
- Se um fix parecer hacky: "Sabendo tudo que sei agora, implementar a solução elegante"
- Pular isso para fixes simples e óbvios — não over-engineer
- Desafiar seu próprio trabalho antes de apresentá-lo

### 6. Autonomous Bug Fixing
- Quando receber um bug report: apenas corrigir. Não pedir hand-holding
- Apontar logs, erros, testes falhando — então resolvê-los
- Zero context switching necessário do usuário
- Ir corrigir testes falhando sem precisar ser instruído sobre como

## Task Management

1. **Plan First:** Escrever plano em `tasks/todo.md` com itens checkáveis
2. **Verify Plan:** Verificar com o usuário antes de iniciar implementação
3. **Track Progress:** Marcar itens como completos conforme avança
4. **Explain Changes:** Resumo de alto nível a cada passo
5. **Document Results:** Adicionar seção de revisão em `tasks/todo.md`
6. **Capture Lessons:** Atualizar `tasks/lessons.md` após correções

## Core Principles

- **Simplicity First:** Fazer cada mudança o mais simples possível. Impacto mínimo no código.
- **No Laziness:** Encontrar causas raiz. Sem fixes temporários. Padrões de desenvolvedor sênior.
- **Minimal Impact:** Mudanças devem tocar apenas o necessário. Evitar introduzir bugs.
