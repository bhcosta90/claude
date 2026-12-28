---
name: fluxo-tarefa
description: Gera, atualiza e valida a documentação de um card (negocio.md, tecnico.md, qa.md, rdm.md, pr.md, monitoramento.md opcional para Datadog ou Sentry e pastas de outros repositórios) em docs-bhcosta90/<branch-ativa>/, com critérios de aceite e casos de teste em BDD (Gherkin), e define o prefixo da branch (feature/, bugfix/ ou hotfix/) pelo tipo do card (monday, Jira, GitHub ou Azure DevOps). Define o fluxo de cada tipo (feature com brainstorming; bugfix e hotfix começando pela causa raiz; hotfix com pós-incidente). Use SEMPRE ao concluir um brainstorming de feature, ao achar a causa raiz de um bugfix ou hotfix, ao concluir a implementação (para finalizar o qa.md e gerar o rdm.md, o pr.md e, se o usuário quiser, o monitoramento.md) e depois do deploy de um hotfix (pós-incidente), ou quando pedirem para criar, atualizar, revisar ou validar a documentação, o roteiro de QA, a RDM, o monitoramento ou o PR de uma feature ou correção.
---

# Documentação do card

Gera os documentos de um card em dois momentos: ao final do brainstorming e ao final da implementação.
Os modelos ficam em `templates/` e são a única fonte do formato: leia o modelo antes de escrever cada
documento. Nesta skill, `D=~/.claude/skills/fluxo-tarefa`. O `fluxo.md` tem o fluxograma para
quem lê: ao mudar o fluxo aqui, atualize-o no mesmo commit.

## Onde ficam

Tudo vai em `docs-bhcosta90/<branch-ativa>/`, na raiz do repositório atual.

- `<branch-ativa>` é o nome exato da branch (`git branch --show-current`), mantendo as barras, que
  viram subpastas. Sem data no caminho. Ex.: branch `feature/13742980384` →
  `docs-bhcosta90/feature/13742980384/`.
- Sem repositório git, ou com HEAD destacado, use um slug curto do card no lugar da branch e o
  diretório de trabalho atual como raiz.
- Só `.md`, exceto as imagens de `prints/`, que é opcional.

```
docs-bhcosta90/feature/13742980384/
├── negocio.md          ← único, fonte das RNs e dos cenários
├── tecnico.md
├── qa.md               ← inclui os testes de ponta a ponta
├── rdm.md
├── pr.md
├── monitoramento.md    ← opcional, só na raiz (ver Fase 2)
├── prints/             ← opcional (ver Fase 2)
└── api-pagamentos/     ← uma pasta por outro repositório afetado
    ├── tecnico.md      ← modelo tecnico-repo.md
    ├── qa.md           ← só se o repositório tem testes próprios
    ├── rdm.md
    └── pr.md
```

## BDD

O comportamento é descrito em cenários, e tudo deriva deles:

- **`negocio.md`**: cada RN tem pelo menos um cenário Gherkin em português (`# language: pt`), com a
  tag da RN (`@RN01`). Cenário declarativo: descreve o comportamento, não a tela nem o código. Um
  comportamento por cenário, com `Então` observável por quem usa. Use `Esquema do Cenário` +
  `Exemplos` quando a regra variar só nos valores.
- **`qa.md`**: cada CT é um cenário. Todo cenário do `negocio.md` vira pelo menos um CT; os extras
  (borda, permissão, regressão) seguem o mesmo formato. Na versão final, os passos citam as telas,
  botões e mensagens reais.
- **Testes automatizados**: nascem dos cenários, antes do código (de fora para dentro), com o nome
  do cenário e a estrutura Dado / Quando / Então. O `tecnico.md` liga cada cenário ao seu teste.
  Prefira esse fluxo ao TDD de teste unitário primeiro; o teste unitário entra depois, para detalhar
  uma regra que o cenário não alcança.

## Fluxo por tipo

O tipo (ver `references/tipo-e-branch.md`) muda o processo. Feature evita construir a coisa errada;
bugfix corrige na causa; hotfix para o dano em produção, rápido e com segurança.

| | Feature | Bugfix | Hotfix |
|---|---|---|---|
| Começa por | Brainstorming | Reproduzir e achar a causa raiz | Reproduzir e conter |
| Teste | Cenários → testes → código | Cenário do bug falhando antes da correção | O mesmo, só o caso do bug |
| Tamanho da mudança | O que o escopo pede | A correção da causa, sem refatoração junto | A menor que resolve; o resto vira débito |
| Antes do deploy | Todos os documentos | Todos, com `negocio.md` curto | `qa.md`, `rdm.md` e `pr.md` |
| Depois do deploy | — | — | Pós-incidente (fase 3) |

Para achar a causa raiz em bugfix e hotfix, use a skill `systematic-debugging`. Não corrija antes de
reproduzir.

## Fase 1

Comum a todos: decida o tipo e a branch com `references/tipo-e-branch.md`. No fim, valide com
`node $D/scripts/validar.mjs docs-bhcosta90/<branch> --fase inicial`, corrija todos os erros e, nos
avisos, corrija ou explique na resposta por que ficam.

### Feature: ao concluir o brainstorming

1. **`negocio.md`** (`templates/negocio.md`): contexto, escopo, RNs e cenários.
2. **`tecnico.md`** (`templates/tecnico.md`): solução, decisões D01… e a tabela cenário → teste.
3. **`qa.md`** (`templates/qa.md`), com **Versão: Inicial**. O que depende do código fica
   `A definir após implementação`.
4. **Outros repositórios**: `<repo>/tecnico.md` (`templates/tecnico-repo.md`) com Status
   `Pendente`, e `<repo>/qa.md` se o repositório tem testes próprios.

O brainstorming só está concluído quando esses documentos existirem e a validação não tiver erros.

### Bugfix: ao achar a causa raiz, antes de corrigir

Sem brainstorming, a menos que a correção exija uma decisão de design.

1. **`negocio.md` curto**: em **Contexto e problema**, o comportamento atual, o esperado e como
   reproduzir; a RN afetada (nova ou já existente) e o cenário do bug. O resto é
   `Não se aplica: <motivo>`.
2. **`tecnico.md`**: **Causa raiz** e a correção planejada.
3. **`qa.md`** com **Versão: Inicial**: um CT que reproduz o bug e CTs de regressão do que fica em
   volta.
4. **Teste**: escreva o teste do cenário do bug e veja ele falhar antes de corrigir.

### Hotfix: ao reproduzir o erro

Sem brainstorming. A pressa não dispensa três coisas: o teste que reproduz o erro, a menor mudança
possível e a RDM com plano de rollback.

1. **`qa.md`** com **Versão: Inicial**: o CT que reproduz o erro e o checklist de smoke test.
   `negocio.md` e `tecnico.md` ficam para a fase 3.
2. **Teste**: escreva o teste do erro e veja ele falhar antes de corrigir.
3. **Escopo**: o que você notar fora do erro não entra. Anote para o pós-incidente.

## Fase 2: ao concluir a implementação (todos os tipos)

1. **`negocio.md` e `tecnico.md`**, se existirem: atualize o que divergiu do plano (escopo,
   decisões, caminhos reais, testes criados).
2. **`qa.md` final**: **Versão: Final**, passos com o que foi construído, nada mais
   `A definir após implementação`. Em cada CT, preencha **Status** (`Passou`, `Falhou` ou
   `Não executado`) e **Evidência** (teste automatizado, consulta ou print). CT que falhou é bug:
   corrija e rode de novo, ou avise o usuário. Nunca marque `Passou` sem ter conferido.
3. **Monitoramento (opcional)**: pergunte ao usuário, com a ferramenta `AskUserQuestion`:
   1. "Quer monitorar esta mudança em produção?" (Sim ou Não).
   2. Só se sim: "Em qual ferramenta?" (Datadog ou Sentry).

   Não pergunte o que ele já respondeu neste card, e não escolha por ele. Se sim, crie o
   **`monitoramento.md`** (`templates/monitoramento.md`) na raiz, só com a ferramenta escolhida; ele
   cobre também os outros repositórios do card. Registre a resposta no campo **Monitoramento** de
   cada `rdm.md` do card (`Datadog`, `Sentry` ou `Não`). Se faltar instrumentação no código, implemente e
   teste antes de fechar a fase; em hotfix, use só os sinais que já existem e anote o resto como
   débito. Não crie monitores na ferramenta sem o usuário pedir: deixe-os como `Pendente`. Nome de
   serviço, projeto ou canal que você não achar no código, pergunte.
4. **`rdm.md`** e **`pr.md`** (`templates/rdm.md`, `templates/pr.md`), na raiz e em cada pasta de
   repositório. O `rdm.md` descreve o que **de fato** foi feito, nunca o planejado. Em hotfix, a
   janela é imediata e o critério de rollback precisa ser objetivo.
5. **Outros repositórios**: quando a alteração foi aplicada, `<repo>/tecnico.md` passa a Status
   `Aplicado`, com **Alterações realizadas** preenchida.
6. **Prints (opcional)**: só quando o usuário pedir ou quando já existirem. Para tirá-los, use a
   skill `prints-medreview`. Salve em `prints/` (ou `<repo>/prints/`) como `ct<nn>-<slug>.png`,
   cite o caminho relativo na **Evidência** do CT e no `rdm.md`. Confira cada imagem antes de citar.
7. **Validar**: `--fase final`, com o mesmo critério da fase 1.

## Fase 3: pós-incidente (só hotfix, depois do deploy)

Quando a produção estiver estável (se houver `monitoramento.md`, confira os sinais dele e atualize-o):

1. **`negocio.md`** (`templates/negocio.md`): o problema do ponto de vista de quem usa, a RN afetada,
   o cenário do erro e a seção **Pós-incidente** preenchida.
2. **`tecnico.md`**: **Causa raiz** e a correção aplicada. Se o hotfix foi paliativo, diga em
   **Débitos técnicos e pendências** o que falta e sugira um card de bugfix para a correção
   definitiva.
3. **Validar**: `--fase pos-incidente`.

## Specs e planos de outras skills

Outras skills podem querer gravar o próprio documento (ex.: a superpowers grava o design em
`docs/superpowers/specs/` e o plano em `docs/superpowers/plans/`). Nada disso vai para
`docs/superpowers/`:

- O design do brainstorming não vira arquivo próprio: o conteúdo entra no `negocio.md` (problema,
  escopo, RNs, cenários) e no `tecnico.md` (solução e decisões).
- O plano de implementação, se houver, fica em `docs-bhcosta90/<branch-ativa>/plano.md`.
- Nenhum desses documentos é commitado separadamente.

## O validador

`scripts/validar.mjs` confere o que é mecânico; a revisão do conteúdo continua sendo sua.

- **Tipo**: vem do campo **Tipo** dos documentos ou do caminho (`hotfix/…`, `bugfix/…`); passe
  `--tipo` para forçar. Os documentos obrigatórios dependem do tipo e da fase, como nas seções acima.
- **Erros**: documento obrigatório ausente; `negocio.md` fora da raiz; RN repetida; RN citada que
  não existe; RN ativa sem CT nem linha na matriz; CT repetido; matriz citando CT inexistente. Nas
  fases final e pós-incidente, também: `A definir após implementação`, campo do modelo não
  preenchido, CT sem Status ou Evidência, print citado que não existe, `monitoramento.md` que não
  bate com o campo **Monitoramento** do `rdm.md` e, no pós-incidente, a seção
  **Pós-incidente** vazia.
- **Avisos**: seção vazia, CT sem RN, CT fora do formato BDD, matriz que contradiz o CT, print sem
  referência, CT que falhou ou não foi executado.

Os testes do validador ficam em `scripts/validar.test.mjs` (`node --test $D/scripts/validar.test.mjs`).
Ao mudar uma regra do validador, atualize os testes.

## Regras de escrita

- **`negocio.md`** sem jargão técnico: um leitor de negócio precisa entender tudo. RNs numeradas,
  objetivas e verificáveis. Os IDs não mudam: regra removida vira `RN03: removida (<motivo>)`.
- **`tecnico.md`** cita caminhos reais do código e registra as decisões com contexto, alternativas
  descartadas e consequências.
- **`qa.md`** precisa ser executável por quem não leu o código.
- **Seção que não se aplica**: escreva `Não se aplica: <motivo>`. Não apague a seção nem a deixe vazia.
- **Não invente**: o que não foi decidido vai para **Dúvidas em aberto** do `negocio.md`.
- **Consistência**: mesmos IDs (RNxx, CTxx, Mxx), nomes e escopo em todos os documentos, inclusive nas
  pastas de repositório. Se o brainstorming mudar de direção, atualize todos.
- Atualize o campo **Atualizado em** de cada documento que mudar.

## Outros repositórios

Se o card exigir mudanças em outro repositório, crie uma pasta com o nome dele (ex.: `api-pagamentos/`).

- **Não crie `negocio.md` nas pastas de repositório.** O da raiz é a única fonte das RNs e dos
  cenários; os outros documentos só fazem referência a eles.
- Testes de ponta a ponta, que passam por mais de um repositório, ficam no `qa.md` da raiz.
- O `rdm.md` do repositório trata do deploy e do rollback daquele repositório.
- O `pr.md` do repositório cita as RNs da raiz em **Por quê** e diz em **Observações** a ordem de
  merge/deploy em relação aos outros PRs do card.

## Ao final

Liste os caminhos dos arquivos gerados ou atualizados e o resultado da validação (erros corrigidos e
avisos que ficaram, com o motivo).
