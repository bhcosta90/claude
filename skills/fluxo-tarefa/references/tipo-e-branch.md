# Tipo da tarefa e branch

Decida o tipo antes de criar a branch ou escrever qualquer documento. Não pergunte: decida e diga
em uma linha qual tipo usou e de onde veio.

O card pode vir do monday, do Jira, do GitHub ou do Azure DevOps. Descubra a origem pelo link ou
pelo id que o usuário passou.

## Ordem de decisão

1. Se o usuário disse o prefixo, use o que ele disse.
2. Senão, se a branch ativa já é `hotfix/…`, `bugfix/…` ou `feature/…`, mantenha.
3. Senão, leia o tipo no card:

| Origem | Link ou id | Onde está o tipo | Como ler |
|---|---|---|---|
| monday | `/boards/<quadro>/pulses/<item>` | Coluna **Tipo** (`task_type`; quadro Tarefas `7484191731`) | `get_board_items_page` com `itemIds` e `includeColumns: true` |
| Jira | chave `ABC-123` | **Issue Type** e labels | Conector Atlassian |
| GitHub | `/issues/<n>` ou `#<n>` | Labels da issue | `gh issue view <n> --json labels,title,body` |
| Azure DevOps | `/_workitems/edit/<n>` | **Work Item Type** e tags | `az boards work-item show --id <n>` |

Não conseguiu ler o card (sem acesso, conector sem login, CLI ausente)? Decida pelo conteúdo, abaixo,
e diga que o card não foi lido.

## Tipo → prefixo

| No card | Prefixo |
|---|---|
| Marcado como hotfix (tipo, label ou tag `hotfix`) | `hotfix/` |
| Bug (monday "Bug", Jira "Bug", label `bug`, work item "Bug") | `bugfix/` |
| Comportamento novo ou melhoria (monday Nova Funcionalidade, Melhoria, Iniciativa & Inovações, Eventos MixPanel; Jira Story, Task, Epic, Improvement, New Feature; label `enhancement` ou `feature`; work item User Story, Product Backlog Item, Feature, Task) | `feature/` |
| Outro tipo, vazio ou sem card | Pelo conteúdo, abaixo |

Pelo conteúdo:

- corrige erro que já afeta a produção e não pode esperar a próxima release → `hotfix/`;
- corrige erro que pode esperar → `bugfix/`;
- comportamento novo ou melhoria → `feature/`.

## Nome da branch

A branch é `<prefixo>/<id-do-card>`, criada a partir da `main`/`master` atualizada:

| Origem | id | Exemplo |
|---|---|---|
| monday | id do item | `hotfix/13807747177` |
| Jira | chave da issue | `feature/ABC-123` |
| GitHub | número da issue | `bugfix/482` |
| Azure DevOps | id do work item | `feature/90215` |
| Sem card | slug curto | `feature/exportar-relatorio` |

## Regras

- Um card, uma branch. Vários cards no mesmo pedido geram uma branch e um conjunto de documentos
  para cada um.
- Todos os repositórios do card usam o mesmo nome de branch. Só abra branch ou worktree em
  repositório que vai mudar.
- Se o conteúdo contradiz o tipo do card (ex.: "Hotfix" que pede tela nova), siga o card e avise o
  usuário. Não altere o card.
- Registre o tipo no campo **Tipo** dos documentos e o link do card no campo **Card**.
