---
name: commit-main-local
description: Commita as alterações pendentes por contexto (seguindo a skill commit), faz o merge da branch na main (ou master) com --no-ff e apaga a branch que foi commitada, tudo local, sem push da main e sem PR. Use quando pedirem "commit-main-local", "commita, faz o merge na main e apaga a branch", "commita e junta na main", "fecha a branch na main" ou equivalente. Para só commitar, use a skill commit; para abrir PRs, use commit-pr. Nunca envolve a develop.
---

# Commit, merge na main e apagar a branch

Fecha o trabalho de uma branch de feature/fix em um passo: commits por contexto, merge na `main` e remoção da branch. Tudo fica **local**: a `main` não é enviada para o remoto e nenhum PR é aberto (é o "local" do nome).

## 1. Conferir a branch

```bash
git branch --show-current
git status --porcelain=v1 -uall
git remote
```

- Guarde o nome da branch atual: é ela que será mergeada e apagada.
- **Pare** se a branch atual for `main`, `master`, `develop` ou começar com `release/`. Não há o que mergear e apagar.
- Descubra a branch principal: `main` se existir (`git show-ref --verify --quiet refs/heads/main`), senão `master`.
- **Nunca** use a `develop` como origem ou destino em nenhuma etapa.

## 2. Plano de commits

Siga as etapas 1 a 5 da skill `commit` (levantar o estado, agrupar por contexto, o que fica de fora, mensagem, plano), com estas diferenças:

- Se não houver nada para commitar mas a branch tiver commits que a principal não tem (`git log --oneline <principal>..HEAD`), pule para o plano do merge.
- No plano, depois da lista de commits, acrescente:

```
Depois dos commits:
   - merge --no-ff de <branch> na <principal> (local, sem push)
   - apagar a branch <branch> (local e, se existir, no remoto)
```

- Termine perguntando se pode commitar, mergear e apagar a branch. **Um único OK vale para tudo.**

## 3. Commitar

Siga a etapa 6 da skill `commit` (um commit por vez, nunca `--no-verify`, conferir o index). **Não faça o push da branch** (etapa 7 da `commit` não se aplica).

Ao final, `git status --porcelain` só pode mostrar o que ficou de fora de propósito. Se sobrou algo, pare: com alterações pendentes o checkout da principal pode levá-las junto ou falhar.

## 4. Merge na principal

```bash
git checkout <principal>
# só se houver remoto com a principal: atualiza sem criar merge
git fetch origin <principal> && git merge --ff-only origin/<principal>
git merge --no-ff --no-edit <branch>
```

- Se o `--ff-only` falhar (a principal local divergiu do remoto), pare e mostre: não resolva com merge nem rebase por conta própria.
- Se o merge der conflito, **pare**: rode `git merge --abort`, volte para a `<branch>` e mostre os arquivos em conflito. Não resolva sozinho.
- Não faça push da principal.

## 5. Apagar a branch

```bash
git branch -d <branch>
```

- Use sempre `-d` (recusa apagar algo não mergeado). Nunca `-D`.
- Se a branch existir no remoto (`git ls-remote --exit-code --heads origin <branch>`), apague também: `git push origin --delete <branch>`.

## 6. Fechar

Mostre:

- `git log --oneline --graph -10`;
- o que ficou de fora dos commits;
- em que branch o repositório ficou (a principal);
- um lembrete de que o merge está só local: para publicar, `git push origin <principal>`.
