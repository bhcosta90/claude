---
name: docs-feature
description: Gera, atualiza e valida a documentação de um card (negocio.md, tecnico.md, qa.md, rdm.md, pr.md e pastas de outros repositórios) em docs-bhcosta90/<branch-ativa>/, com critérios de aceite e casos de teste em BDD (Gherkin), e define o prefixo da branch (feature/, bugfix/ ou hotfix/) pelo Tipo do card no monday. Use SEMPRE ao concluir um brainstorming de implementação nova e SEMPRE ao concluir a implementação (para finalizar o qa.md e gerar o rdm.md e o pr.md), ou quando pedirem para criar, atualizar, revisar ou validar a documentação, o roteiro de QA, a RDM ou o PR de uma feature ou correção.
---

# Documentação do card

Gera os documentos de um card em dois momentos: ao final do brainstorming e ao final da implementação.
Os modelos ficam em `templates/` e são a única fonte do formato: leia o modelo antes de escrever cada
documento. Nesta skill, `D=~/.claude/skills/docs-feature`.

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

## Fase 1: ao concluir o brainstorming

1. **Tipo e branch**: siga `references/tipo-e-branch.md`.
2. **`negocio.md`** (`templates/negocio.md`): contexto, escopo, RNs e cenários.
3. **`tecnico.md`** (`templates/tecnico.md`): solução, decisões D01… e a tabela cenário → teste.
4. **`qa.md`** (`templates/qa.md`), com **Versão: Inicial**. O que depende do código fica
   `A definir após implementação`.
5. **Outros repositórios**: `<repo>/tecnico.md` (`templates/tecnico-repo.md`) com Status
   `Pendente`, e `<repo>/qa.md` se o repositório tem testes próprios.
6. **Validar**: `node $D/scripts/validar.mjs docs-bhcosta90/<branch> --fase inicial`. Corrija todos
   os erros. Avisos: corrija ou explique na resposta por que ficam.

O brainstorming só está concluído quando esses documentos existirem e a validação não tiver erros.

## Fase 2: ao concluir a implementação

1. **`negocio.md` e `tecnico.md`**: atualize o que divergiu do plano (escopo, decisões, caminhos
   reais, testes criados).
2. **`qa.md` final**: **Versão: Final**, passos com o que foi construído, nada mais
   `A definir após implementação`. Em cada CT, preencha **Status** (`Passou`, `Falhou` ou
   `Não executado`) e **Evidência** (teste automatizado, consulta ou print). CT que falhou é bug:
   corrija e rode de novo, ou avise o usuário. Nunca marque `Passou` sem ter conferido.
3. **`rdm.md`** e **`pr.md`** (`templates/rdm.md`, `templates/pr.md`), na raiz e em cada pasta de
   repositório. O `rdm.md` descreve o que **de fato** foi feito, nunca o planejado.
4. **Outros repositórios**: quando a alteração foi aplicada, `<repo>/tecnico.md` passa a Status
   `Aplicado`, com **Alterações realizadas** preenchida.
5. **Prints (opcional)**: só quando o usuário pedir ou quando já existirem. Para tirá-los, use a
   skill `prints-medreview`. Salve em `prints/` (ou `<repo>/prints/`) como `ct<nn>-<slug>.png`,
   cite o caminho relativo na **Evidência** do CT e no `rdm.md`. Confira cada imagem antes de citar.
6. **Validar**: `node $D/scripts/validar.mjs docs-bhcosta90/<branch> --fase final`, com o mesmo
   critério da fase 1.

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

- **Erros**: `negocio.md` ausente ou fora da raiz; RN repetida; RN citada que não existe; RN ativa
  sem CT nem linha na matriz; CT repetido; matriz citando CT inexistente. Na fase final, também:
  `rdm.md`/`pr.md` ausentes, `A definir após implementação`, campo do modelo não preenchido, CT sem
  Status ou Evidência, e print citado que não existe.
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
- **Consistência**: mesmos IDs (RNxx, CTxx), nomes e escopo em todos os documentos, inclusive nas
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
