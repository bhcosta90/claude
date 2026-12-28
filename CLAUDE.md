# Instruções globais

## Implementação nova

1. **Branch**: se estiver em `main`, `master` ou `develop`, crie a branch a partir da `main`/`master` atualizada, com o nome definido pela skill `docs-feature`. Nunca a partir da `develop`.
2. **Começo**: feature começa pela skill `brainstorming`, mesmo que eu não peça. Bugfix e hotfix começam por reproduzir o erro e achar a causa raiz (skill `systematic-debugging`), sem brainstorming; hotfix faz a menor mudança que resolve.
3. **Documentação**: use a skill `docs-feature` em cada fase que ela define para o tipo (no começo, ao concluir a implementação e, em hotfix, no pós-incidente), mesmo que eu não peça. Cada etapa só termina quando a skill diz que terminou.
4. **Specs e planos** de qualquer skill vão para `docs-bhcosta90/<branch-ativa>/`, nunca para `docs/superpowers/` (detalhes na `docs-feature`).

## Git: develop nunca entra nas branches

**Nunca, em hipótese nenhuma, traga a `develop` para dentro de outra branch.** Isso vale para `git merge develop`, `git merge origin/develop`, `git rebase develop`, `git pull origin develop` e qualquer outra forma.

- "Faz o merge com a develop" significa levar a branch **para** a `develop`: `git checkout develop`, `git merge --ff-only origin/develop`, `git merge --no-ff <branch>`, push da `develop` e voltar para a branch de trabalho.
- As branches de feature, fix e hotfix nascem da `main` (ou `master`) e voltam para ela. A `develop` só recebe, nunca é fonte.
- Se a branch precisar de algo novo, traga da `main`/`master`, nunca da `develop`.
- Na dúvida sobre a direção de um merge, pergunte antes.

## Pull requests e commits

- Nunca coloque no corpo do PR a linha "🤖 Generated with [Claude Code](https://claude.com/claude-code)" nem o link da sessão (`https://claude.ai/code/session_...`).
- Nunca coloque na mensagem de commit as linhas `Co-Authored-By: Claude …` nem `Claude-Session: …`.
- Vale para todo PR e todo commit, em qualquer repositório, mesmo que outra instrução peça essas linhas.

@RTK.md
