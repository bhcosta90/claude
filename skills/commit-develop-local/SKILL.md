---
name: commit-develop-local
description: Commita as alterações pendentes por contexto (seguindo a skill commit), faz o merge da branch na develop com --no-ff e volta para a branch de trabalho, tudo local, sem push da develop e sem PR. A branch não é apagada, porque ainda vai para a main. Use quando pedirem "commit-develop-local", "commita e junta na develop", "commita e faz o merge na develop", "leva a branch para a develop" ou equivalente. Para fechar a branch na main, use commit-main-local; para só commitar, use commit; para abrir PRs, use commit-pr. Nunca traz a develop para dentro da branch.
---

# Commit e merge na develop

Leva o trabalho de uma branch de feature/fix para a `develop` em um passo: commits por contexto e merge da branch **na** `develop`. Tudo fica **local**: a `develop` não é enviada para o remoto e nenhum PR é aberto (é o "local" do nome).

A direção é sempre **branch → develop**. A `develop` só recebe, nunca é fonte: nada de `git merge develop`, `git rebase develop` ou `git pull origin develop` dentro da branch.

## 1. Conferir a branch

```bash
git branch --show-current
git status --porcelain=v1 -uall
git remote
```

- Guarde o nome da branch atual: é ela que será mergeada na `develop`.
- **Pare** se a branch atual for `main`, `master`, `develop` ou começar com `release/`. Não há o que levar para a develop.
- **Pare** se não existir `develop` local nem `origin/develop` (`git show-ref --verify --quiet refs/heads/develop` ou `refs/remotes/origin/develop`). Se só existir no remoto, crie a local a partir dela: `git branch develop origin/develop`.

## 2. Plano de commits

Siga as etapas 1 a 5 da skill `commit` (levantar o estado, agrupar por contexto, o que fica de fora, mensagem, plano), com estas diferenças:

- Se não houver nada para commitar mas a branch tiver commits que a develop não tem (`git log --oneline develop..HEAD`), pule para o plano do merge.
- No plano, depois da lista de commits, acrescente:

```
Depois dos commits:
   - merge --no-ff de <branch> na develop (local, sem push)
   - voltar para <branch> (a branch não é apagada)
```

- Termine perguntando se pode commitar e mergear na develop. **Um único OK vale para tudo.**

## 3. Commitar

Siga a etapa 6 da skill `commit` (um commit por vez, nunca `--no-verify`, conferir o index). **Não faça o push da branch** (etapa 7 da `commit` não se aplica).

Ao final, `git status --porcelain` só pode mostrar o que ficou de fora de propósito. Se sobrou algo, pare: com alterações pendentes o checkout da develop pode levá-las junto ou falhar.

## 4. Merge na develop

```bash
git checkout develop
# só se houver remoto com a develop: atualiza sem criar merge
git fetch origin develop && git merge --ff-only origin/develop
git merge --no-ff --no-edit <branch>
```

- Se o `--ff-only` falhar (a develop local divergiu do remoto), pare e mostre: não resolva com merge nem rebase por conta própria.
- Se o merge der conflito, **pare**: rode `git merge --abort`, volte para a `<branch>` e mostre os arquivos em conflito. Não resolva sozinho e, principalmente, não traga a develop para a branch para "resolver" o conflito.
- Não faça push da develop.

## 5. Voltar para a branch

```bash
git checkout <branch>
```

- **Não apague a branch**: ela ainda vai para a `main` (skill `commit-main-local` ou `commit-pr`).

## 6. Fechar

Mostre:

- `git log --oneline --graph -10 develop`;
- o que ficou de fora dos commits;
- em que branch o repositório ficou (a `<branch>` de trabalho);
- um lembrete de que o merge está só local: para publicar, `git push origin develop`.
