# Tipo da tarefa e branch

Decida o tipo antes de criar a branch ou escrever qualquer documento. Não pergunte: decida e diga
em uma linha qual tipo usou e de onde veio.

## Ordem de decisão

1. Se o usuário disse o prefixo, use o que ele disse.
2. Senão, se a branch ativa já é `hotfix/…`, `bugfix/…` ou `feature/…`, mantenha.
3. Senão, leia a coluna **Tipo** do card no monday (id `task_type` no quadro Tarefas, `7484191731`)
   com `get_board_items_page`, passando `itemIds` e `includeColumns: true`. O quadro e o item vêm do
   link: `/boards/<quadro>/pulses/<item>`.

| Tipo no card | Prefixo |
|---|---|
| Hotfix | `hotfix/` |
| Bug | `bugfix/` |
| Nova Funcionalidade, Melhoria, Iniciativa & Inovações, Eventos MixPanel | `feature/` |
| Segurança, Infraestrutura, Organização, Testes, Outros, vazio, ou sem card | Pelo conteúdo, abaixo |

Pelo conteúdo:

- corrige erro que já afeta a produção e não pode esperar a próxima release → `hotfix/`;
- corrige erro que pode esperar → `bugfix/`;
- comportamento novo ou melhoria → `feature/`.

## Regras

- A branch é `<prefixo>/<id-do-card>` (ex.: `hotfix/13807747177`), criada a partir da `main`/`master`
  atualizada. Sem card, use um slug curto no lugar do id.
- Um card, uma branch. Vários cards no mesmo pedido geram uma branch e um conjunto de documentos
  para cada um.
- Todos os repositórios do card usam o mesmo nome de branch. Só abra branch ou worktree em
  repositório que vai mudar.
- Se o conteúdo contradiz o Tipo do card (ex.: "Hotfix" que pede tela nova), siga o card e avise o
  usuário. Não altere o card.
- Registre o tipo no campo **Tipo** do `negocio.md` e do `rdm.md`.
- Em `hotfix` e `bugfix`, o `negocio.md` traz em **Contexto e problema** o comportamento atual, o
  esperado e como reproduzir, e o `qa.md` tem um CT que reproduz o erro original.
