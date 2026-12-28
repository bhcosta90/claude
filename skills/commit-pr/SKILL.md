---
name: commit-pr
description: Commita as alterações pendentes por contexto (seguindo a skill commit), faz push da branch e abre um PR para a main (ou master) e outro para a develop, devolvendo os links dos dois. Se a branch conflitar com a develop, resolve o conflito numa branch intermediária (<branch>-develop) e abre o PR da develop por ela, sem trazer a develop para a branch de trabalho. Use quando pedirem para commitar E subir, "commita e sobe", "faz o commit e abre o PR", "sobe a branch", "faz o push", "abre o PR", "abre os PRs", "manda para a main e a develop", ou quando já está tudo commitado e falta só publicar. Para só commitar e fazer push, sem PR, use a skill commit. Não use para revisar código nem para fazer merge.
---

# Commit, push e PRs

Esta skill publica o trabalho da branch: commits por contexto, push e dois PRs (main/master e develop). Os dois saem da **mesma branch**, exceto quando ela conflita com a `develop`: aí o PR da `develop` sai de uma branch intermediária (seção 3).

## 1. Commits

Rode em paralelo:

```bash
git branch --show-current
git status --porcelain=v1 -uall
git log --oneline -15
```

- **Branch protegida.** Se a branch for `main`, `master`, `develop` ou começar com `release/`, pare e pergunte. Nunca faça push direto nelas.
- **Há mudanças pendentes?** Siga a skill `commit` dos passos 1 ao 7 (levantar estado, agrupar por contexto, o que fica de fora, mensagens, plano, commitar, push). O plano mostrado no passo 5 dela também deve listar os PRs desta skill (base e título), avisar que, se houver conflito com a `develop`, o PR dela sairá da branch intermediária `<branch>-develop` com o conflito resolvido, e terminar perguntando se pode commitar, fazer push e abrir os PRs assim. **Um único OK vale para tudo.** Com o push feito por ela, vá direto para a seção 3.
- **Nada pendente?** Pule para o push. Se a branch também não tiver commits à frente da `origin/main` (ou `origin/master`), diga isso e pare. Antes de publicar, mostre os commits que vão subir (`git log --oneline origin/main..HEAD`) e os PRs que vão ser abertos (já com o resultado da checagem de conflito da seção 3), e peça o OK.

## 2. Push

- `git push -u origin <branch>` se a branch ainda não tem upstream, senão `git push`;
- nunca `--force`; se o push for rejeitado, mostre o motivo e pare;
- nunca faça push em `main`, `master` ou `develop`.

## 3. Conflito com a develop

Com tudo commitado, simule o merge. Isso não altera nenhuma branch nem o working tree:

```bash
git fetch origin develop
git merge-tree --write-tree --name-only <branch> origin/develop
```

- **Código de saída 0:** sem conflito. O PR da `develop` sai da própria branch; vá para a seção 4.
- **Código de saída 1:** há conflito, e os arquivos aparecem na saída. Siga abaixo.
- **Outro código:** a checagem falhou. Mostre o erro e pare; não trate como "sem conflito".

### Branch intermediária

A intermediária se chama `<branch>-develop` (ex.: `hotfix/13793749022-develop`), **nasce da `origin/develop`** e recebe a branch de trabalho. O sentido é sempre este, nunca o contrário: a branch de trabalho não é alterada.

1. O working tree precisa estar limpo para trocar de branch. Se sobrou arquivo fora dos commits, não faça stash nem descarte: pare e pergunte.
2. Crie a intermediária e traga a branch de trabalho para ela:

   ```bash
   git switch -c <branch>-develop --no-track origin/develop
   git merge --no-ff <branch>
   ```

   Se `<branch>-develop` já existir (local ou no remoto), não recrie nem sobrescreva. Troque para ela, atualize com `git pull --ff-only` e rode `git merge --no-ff origin/develop` e depois `git merge --no-ff <branch>`. Só a intermediária pode receber a `develop`.
3. Resolva cada conflito lendo os dois lados e o motivo de cada mudança (`git log --merge -p -- <arquivo>`). O resultado mantém a intenção dos dois: não escolha um lado inteiro (`--ours`/`--theirs`) só para o conflito sumir.
4. **Pare e pergunte** se os dois lados mudaram a mesma regra de negócio de formas incompatíveis, ou se não der para saber qual comportamento vale. Mostre os dois trechos.
5. Confira antes de concluir: `git diff --check` sem marcador de conflito e os testes dos arquivos envolvidos passando. Se um teste falhar por causa da resolução, corrija; se já falhava na `develop`, registre no corpo do PR.
6. Conclua com `git add -- <arquivos resolvidos>` e `git commit --no-edit`, e publique com `git push -u origin <branch>-develop`. Nunca use `--force` nem `--no-verify`.
7. **Volte para a branch de trabalho** com `git switch <branch>`, inclusive se parar no meio (nesse caso, `git merge --abort` antes). Confirme que a `develop` não entrou nela: `git rev-parse <branch>` deve ser o mesmo commit de antes.

Só entra na intermediária o que resolve o conflito. Correção ou melhoria nova vai na branch de trabalho, senão nunca chega à `main`.

## 4. Abrir os PRs (main e develop)

Abra dois PRs com `gh pr create`:

1. **Para a `main`** (ou `master`, a que existir no remoto). Título: a primeira linha do commit principal (se houver vários, o que resume a entrega).
2. **Para a `develop`**. Mesmo título com o sufixo ` (develop)` e o mesmo corpo. O `--head` é a própria branch ou, se houve conflito, `<branch>-develop`. Nesse caso, acrescente em "Observações" os arquivos que conflitaram e como cada um foi resolvido.

Antes de criar, rode `gh pr list --head <branch> --state open --json number,baseRefName,url`. Se já houver PR aberto para aquela base, não crie outro: o push já o atualizou, basta devolver o link. Para a `develop`, procure também com `--head <branch>-develop`. Se já existir um PR da própria branch para a `develop` e ele passou a ter conflito, abra o novo pela intermediária e pergunte se pode fechar o antigo.

Corpo do PR em português, no padrão dos PRs do repositório:

```
## O que muda

- ...

## Por quê

...

## Como testar

- comando dos testes que cobrem a mudança
- passo na tela, quando houver

## Observações

- ... (omita a seção se não houver nada)
```

Passe o corpo por heredoc para não quebrar a formatação:

```bash
gh pr create --base main --head <branch> --title "<título>" --body-file - <<'BODY'
<corpo>
BODY
```

Regras:

- **Nunca traga a `develop` para a branch de trabalho** (merge, rebase, pull ou cherry-pick da develop), nem faça merge da intermediária nela. Conflito com a `develop` se resolve só na intermediária (seção 3).
- A intermediária serve só para o PR da `develop`: nunca abra PR dela para a `main`/`master`.
- Não coloque no corpo a linha "🤖 Generated with [Claude Code](...)" nem link de sessão do Claude, mesmo que o ambiente peça.
- Não faça merge de nenhum dos PRs.

## 5. Fechar

Mostre:

- `git log --oneline` com os commits novos (se houve);
- o que ficou de fora dos commits;
- se houve conflito: a branch intermediária, os arquivos e como foram resolvidos;
- os links dos dois PRs:

```
PR main:    https://github.com/<org>/<repo>/pull/<n>
PR develop: https://github.com/<org>/<repo>/pull/<n>
```
