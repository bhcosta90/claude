---
name: docs-feature
description: Descobre o tipo da tarefa (hotfix, bugfix ou feature) pelo card do monday para definir o prefixo da branch, e gera e atualiza a documentação de uma feature ou correção (negocio.md, tecnico.md, qa.md, rdm.md, prints/ e pastas de outros repositórios) em docs-bhcosta90/<branch-ativa>/. Use SEMPRE ao concluir um brainstorming de implementação nova e SEMPRE ao concluir a implementação (para tirar com o Playwright global os prints dos testes em prints/, finalizar o qa.md e gerar o rdm.md), ou quando pedirem para criar, atualizar ou revisar a documentação, o roteiro de QA, os prints ou a RDM de uma feature.
---

# Documentação da feature
 
Gera os documentos de um card em dois momentos: ao final do brainstorming (`/brainstorming`) e ao final da implementação.
 
## Tipo da tarefa e branch
 
Antes de criar a branch ou escrever qualquer documento, descubra o tipo da tarefa e decida o prefixo. Não pergunte: decida e diga em uma linha qual tipo usou e de onde veio.
 
1. Se o usuário disse o prefixo, use o que ele disse.
2. Senão, se a branch ativa já é `hotfix/…`, `bugfix/…` ou `feature/…`, mantenha.
3. Senão, leia a coluna **Tipo** do card no monday (id `task_type` no quadro Tarefas, `7484191731`) com `get_board_items_page`, passando `itemIds` e `includeColumns: true`. O quadro e o item vêm do link: `/boards/<quadro>/pulses/<item>`.
 
| Tipo no card | Prefixo |
|---|---|
| Hotfix | `hotfix/` |
| Bug | `bugfix/` |
| Nova Funcionalidade, Melhoria, Iniciativa & Inovações, Eventos MixPanel | `feature/` |
| Segurança, Infraestrutura, Organização, Testes, Outros, vazio, ou sem card | Decida pelo conteúdo, abaixo |
 
Pelo conteúdo: corrige erro que já afeta a produção e não pode esperar a próxima release → `hotfix/`; corrige erro que pode esperar → `bugfix/`; comportamento novo ou melhoria → `feature/`.
 
- A branch é `<prefixo>/<id-do-card>` (ex.: `hotfix/13807747177`), a partir da `main`/`master` atualizada. Sem card, use um slug curto no lugar do id.
- Um card, uma branch. Vários cards no mesmo pedido geram uma branch e um conjunto de documentos para cada um.
- Todos os repositórios do card usam o mesmo nome de branch. Só abra branch ou worktree em repositório que vai mudar.
- Se o conteúdo contradiz o Tipo do card (ex.: "Hotfix" que pede tela nova), siga o card e avise o usuário. Não altere o card.
- Registre o tipo no campo **Tipo** do `negocio.md` e do `rdm.md`.
- Em `hotfix` e `bugfix`, o `negocio.md` traz em **Contexto e problema** o comportamento atual, o esperado e como reproduzir, e o `qa.md` tem um CT que reproduz o erro original.
 
## Onde ficam
 
Tudo vai em `docs-bhcosta90/<branch-ativa>/`, na raiz do repositório atual.
 
- `<branch-ativa>` é o nome exato da branch (`git branch --show-current`), mantendo as barras, que viram subpastas. Sem data no caminho.
- Exemplo: na branch `feature/oi`, o caminho fica `docs-bhcosta90/feature/oi/`.
- Sem repositório git, ou com HEAD destacado, use um slug curto do card no lugar da branch e o diretório de trabalho atual como raiz.
- Todo arquivo em `docs-bhcosta90` é `.md`, exceto os `.png` das pastas `prints/`.
```
docs-bhcosta90/feature/oi/
├── negocio.md          ← único, fonte das RNs
├── tecnico.md
├── qa.md               ← inclui os testes de ponta a ponta
├── rdm.md
├── pr.md               ← título e descrição do PR
├── prints/             ← prints dos testes, um por CT com tela
│   ├── ct01-cadastro-com-sucesso.png
│   └── ct02-erro-email-invalido.png
├── api-pagamentos/     ← uma pasta por outro repositório afetado
│   ├── tecnico.md
│   ├── qa.md
│   ├── rdm.md
│   ├── pr.md
│   └── prints/         ← prints dos CTs do qa.md deste repo
└── app-mobile/
    ├── tecnico.md
    ├── qa.md
    ├── rdm.md
    ├── pr.md
    └── prints/
```
 
## Quando gerar cada documento
 
| Documento | Público | No brainstorming | Após a implementação |
|---|---|---|---|
| `negocio.md` | PO, stakeholders, áreas de negócio | Cria | Atualiza se o escopo mudou |
| `tecnico.md` | Devs, Tech Lead | Cria | Atualiza se a implementação divergiu |
| `qa.md` | QA | Cria a versão inicial | Finaliza |
| `rdm.md` | Gestão, aprovadores da mudança | Não cria | Cria |
| `pr.md` | Revisores do PR | Não cria | Cria |
| `prints/` | Dono da tarefa, QA, revisores | Não cria | Cria (ver **Prints**) |
| `<repo>/tecnico.md` | Devs do outro repo | Cria (Status `Pendente`) | Atualiza (Status `Aplicado`) |
| `<repo>/qa.md` | QA | Cria a versão inicial | Finaliza |
| `<repo>/rdm.md` | Gestão | Não cria | Cria |
| `<repo>/pr.md` | Revisores do PR daquele repo | Não cria | Cria |
| `<repo>/prints/` | Dono da tarefa, QA | Não cria | Cria, se o repo tem tela |
 
O brainstorming só está concluído quando os documentos da coluna "No brainstorming" existirem.

A etapa pós-implementação só está concluída quando os prints tiverem sido tirados, conferidos e salvos, e o `qa.md` final apontar para eles.
 
## Modelos
 
### `negocio.md`
 
Escrito sem jargão técnico; um leitor de negócio precisa entender tudo. Regras numeradas RN01, RN02…, cada uma objetiva e verificável. Critérios de aceite em Dado / Quando / Então.
 
```markdown
# <Card>: documentação de negócio
 
- **Tipo**: Hotfix | Bugfix | Feature
 
## Contexto e problema
<!-- qual dor ou oportunidade motiva a mudança -->
 
## Objetivo
<!-- resultado esperado, mensurável quando possível -->
 
## Público / personas afetadas
 
## Escopo
 
### Entra
 
### Não entra
 
## Regras de negócio
 
- **RN01**: <regra objetiva e verificável>
 
## Fluxo do usuário
 
1. <passo, do ponto de vista de quem usa>
 
## Critérios de aceite
 
- **Dado** <contexto>, **quando** <ação>, **então** <resultado>.
 
## Métricas de sucesso
 
## Riscos, premissas e dependências
 
## Dúvidas em aberto
```
 
### `tecnico.md`
 
Cite caminhos reais do código quando existirem. Inclua as alternativas descartadas e o motivo. Mostre onde cada RNxx é implementada.
 
```markdown
# <Card>: documentação técnica
 
## Visão geral da solução
 
### Decisões de arquitetura
 
### Alternativas descartadas
 
| Alternativa | Motivo do descarte |
|---|---|
 
## Componentes afetados
<!-- arquivos, módulos, serviços, com caminhos reais do código -->
 
## Modelo de dados
<!-- tabelas/campos novos ou alterados, migrations -->
 
## Contratos de API
<!-- endpoints, payloads de request/response, códigos de erro -->
 
## Integrações externas e eventos
<!-- filas, webhooks, analytics -->
 
## Regras de negócio → implementação
 
| RN | Onde é tratada |
|---|---|
| RN01 | |
 
## Segurança e permissões
 
## Performance e escalabilidade
 
## Observabilidade
<!-- logs, métricas, alertas -->
 
## Estratégia de testes automatizados
 
## Plano de rollout e rollback
<!-- feature flag, migração de dados, ordem de deploy -->
 
## Débitos técnicos e pendências
```
 
### `qa.md`
 
O QA precisa executar sem ler o código. Tem duas etapas:
 
- **Versão inicial (brainstorming)**: casos de teste derivados das RNs, matriz de rastreabilidade e pré-requisitos. O que depende do código (nome de tela, texto exato de mensagem, flag) fica marcado como `A definir após implementação`.
- **Versão final (após a implementação)**: atualize passos e resultados esperados com o que foi construído, preencha tudo que estava `A definir após implementação`, ajuste os casos se a implementação divergiu do plano e preencha a **Evidência** de cada CT com o print (ver **Prints**). Só então o roteiro está pronto para o QA.
```markdown
# <Card>: roteiro de QA
 
- **Versão**: Inicial | Final
 
## Pré-requisitos
 
- **Ambiente**:
- **Usuários / perfis de teste**:
- **Massa de dados**:
- **Flags habilitadas**:
 
## Casos de teste
 
<!--
Cobertura obrigatória: caminho feliz; cenários negativos e mensagens de erro;
casos de borda (valores limite, campos vazios, caracteres especiais, volume alto);
permissões (cada perfil); regressão de funcionalidades vizinhas;
plataformas (web/mobile/navegadores), quando aplicável.
-->
 
### CT01: <título>
 
- **Objetivo**:
- **Regra de negócio coberta**: RN01
- **Prioridade**: Alta | Média | Baixa
- **Pré-condições**:
- **Passos**:
  1.
- **Resultado esperado**:
- **Evidência**: `prints/ct01-<slug>.png` <!-- versão final; sem tela: "Sem print: <motivo>" -->
 
## Matriz de rastreabilidade
 
| RN | Casos de teste |
|---|---|
| RN01 | CT01 |
 
## Checklist de smoke test pós-deploy
 
- [ ]
```
 
Toda RN precisa de pelo menos um CT.
 
### `rdm.md`
 
Descrição para a RDM. Descreve o que **de fato** foi feito, nunca o planejado. A descrição é sempre em nível de negócio.
 
```markdown
# <Card>: requisição de mudança
 
- **Tipo**: Hotfix | Bugfix | Feature
 
## Descrição
<!-- o que foi feito, em nível de negócio e sem jargão técnico -->
 
## Possível impacto
<!-- quem/o que pode ser afetado -->
 
## Prova do impacto ou de que não há impacto
<!-- evidência: testes, consultas, comparação antes/depois, escopo isolado; cite os prints em prints/ -->
 
## Solução
<!-- como o problema foi resolvido -->
 
## Plano de implementação
 
## Plano de rollback
```
 
### `pr.md`
 
Título e descrição do PR, prontos para colar.
 
```markdown
# Título
 
<título curto do PR>
 
# Descrição
 
## O que muda
 
## Por quê
<!-- referência às RNs do negocio.md -->
 
## Como testar
<!-- resumo; o roteiro completo está no qa.md -->
 
## Observações
```
 
### `<repo>/tecnico.md`
 
```markdown
# <Card>: impacto em <nome-do-repositorio>
 
- **Repositório**: <nome, URL ou caminho local>
- **Branch de referência**: <branch>
- **Status**: Pendente | Aplicado
 
## Motivo
<!-- por que este repo precisa mudar e quais RNxx (do negocio.md da raiz) motivam a mudança -->
 
## Dependências e ordem de deploy
 
## Riscos de compatibilidade
<!-- breaking changes, versionamento de API, retrocompatibilidade -->
 
<!-- A partir daqui, as mesmas seções do tecnico.md da raiz -->
 
## Visão geral da solução
## Componentes afetados
## Modelo de dados
## Contratos de API
## Integrações externas e eventos
 
## Regras de negócio → implementação
 
| RN | Onde é tratada |
|---|---|
 
## Segurança e permissões
## Performance e escalabilidade
## Observabilidade
## Estratégia de testes automatizados
## Plano de rollout e rollback
## Débitos técnicos e pendências
 
## Alterações realizadas
<!-- preencher quando o Status virar Aplicado: branch criada neste repo, commits/PR, arquivos modificados e desvios em relação ao planejado -->
```
 
## Outros repositórios
 
Se o card exigir mudanças em outro repositório, crie uma pasta com o nome dele (ex.: `api-pagamentos/`).
 
- **Não crie `negocio.md` nas pastas de repositório.** O `negocio.md` da raiz é a única fonte das RNs; os outros documentos só fazem referência a elas.
- O `qa.md` do repositório segue o modelo do `qa.md` e cobre os testes dele. Testes de ponta a ponta, que passam por mais de um repositório, ficam no `qa.md` da raiz.
- O `rdm.md` do repositório segue o modelo do `rdm.md` e trata do deploy e do rollback daquele repositório.
- O `pr.md` do repositório segue o modelo do `pr.md` e descreve o PR daquele repositório. No **Por quê**, cite as RNs do `negocio.md` da raiz; em **Observações**, diga a ordem de merge/deploy em relação aos outros PRs do card.
- Quando a alteração for aprovada e executada a partir do repositório atual, atualize o `<repo>/tecnico.md`: Status para `Aplicado` e seção **Alterações realizadas** preenchida.

## Prints (após a implementação)

Ao concluir a implementação, execute os casos de teste do `qa.md` no navegador com o Playwright global e salve um print de cada um em `prints/`, ao lado do `qa.md` correspondente: `docs-bhcosta90/<branch-ativa>/prints/` para a raiz e `docs-bhcosta90/<branch-ativa>/<repo>/prints/` para os outros repositórios. É assim que o dono da tarefa vê o que foi feito e testado. Faça isso antes de finalizar o `qa.md`, porque os prints confirmam os passos e os resultados esperados.

### Ferramenta

- Use o Playwright global em `~/.playwright-global` (Chromium e `libasound` já instalados). Leia o `README.md` dele. Não instale Playwright no projeto nem por tarefa.
- Escreva o roteiro fora do repositório (no scratchpad da sessão), importando `/home/bhcosta90/.playwright-global/index.mjs`, e abra o navegador com `abrirNavegador()`. Não deixe o roteiro em `docs-bhcosta90` nem no repositório.
- Suba a aplicação localmente (lerd, `pnpm dev`, `npm run dev`…) e use só endereços locais (`localhost`, `*.localhost`, `*.test`). Desligue no fim o que você subiu.
- Janela padrão `1440x900`. Use `fullPage: true` quando o resultado ficar abaixo da dobra e um recorte (`locator.screenshot`) quando o foco for um componente.

### Login e dados

- Faça login pelas funções do módulo (`loginFilament`, `loginAreaDeMembros`) ou, em outro projeto, com `credenciais('<repositório>')`, que lê `~/.playwright-global/credenciais/<repositório>.env`. Sem o arquivo ou sem a chave, peça. Não procure senhas em outros lugares.
- Nunca escreva a senha no roteiro, em comando, em log, na resposta nem na memória, e não faça print da tela de login preenchida.
- Cenário que não existe no banco: não altere dados para forçá-lo. Simule a resposta com `page.route` e dados fictícios.
- Cubra nomes, e-mails, telefones e fotos com `mascararTexto(page, /regex/, '{NOME}')` antes do print, e esconda as barras de desenvolvimento com `esconderBarrasDev(page)`.
- Telas Livewire/Filament: envolva cada mudança de campo ou clique em `esperarLivewire(page, ...)`.

### O que fotografar

- Um print por CT com tela: caminho feliz, erros e mensagens, casos de borda e cada perfil de permissão. Se o CT passa por várias telas, um print do resultado final basta; acrescente o de passos intermediários só quando mostrarem algo que o resultado não mostra.
- Nome: `ct<nn>-<slug-do-titulo>.png` (ex.: `ct03-erro-email-invalido.png`). Vários prints do mesmo CT: `ct03-1-…`, `ct03-2-…`.
- Em `hotfix` e `bugfix`, o CT que reproduz o erro original leva o print do comportamento corrigido.
- CT sem tela (API, job, comando, migration): não force um print. No `qa.md`, o campo **Evidência** fica `Sem print: <motivo>`, citando o teste automatizado ou a consulta que comprova.
- Para antes e depois de um card da MedReview, use a skill `prints-medreview`; esta seção cobre só o depois, como evidência dos testes.

### Conferir

- Abra cada imagem (com a ferramenta de leitura) e confira se ela mostra o **resultado esperado** do CT. HTTP 200 não garante a tela certa.
- Print com erro, tela em branco, carregando, dado pessoal ou barra de dev não vale: corrija e tire de novo.
- Se o print revelar que o CT falhou, é bug: corrija a implementação, rode de novo e só então salve. Não guarde print de falha como evidência de sucesso, e não esconda a falha: avise o usuário.
- Ao tirar os prints de novo, apague os antigos que não valem mais, para a pasta ter só a versão final.

### Registrar

- No `qa.md` final, preencha o campo **Evidência** de cada CT com o caminho relativo do print.
- No `rdm.md`, cite os prints em **Prova do impacto ou de que não há impacto**.
- Na resposta final, liste os prints salvos junto com os documentos e diga quais CTs ficaram sem print e por quê.
## Regras gerais
 
- Os documentos devem ser **consistentes entre si**, inclusive os das pastas de repositórios: mesmos IDs de regras (RNxx), mesma nomenclatura e mesmo escopo.
- O que ainda não foi definido vai para **Dúvidas em aberto** do `negocio.md`. Não invente.
- Se o brainstorming mudar de direção depois que os documentos existirem, atualize todos.
- Ao final, liste os caminhos dos arquivos gerados ou atualizados.
