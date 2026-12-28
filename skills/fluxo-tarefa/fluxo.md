# Fluxo da skill fluxo-tarefa

Fluxograma para quem lê; a fonte das regras é o `SKILL.md`. Ao mudar o fluxo lá, atualize este
diagrama no mesmo commit.

Para ver o diagrama: no PhpStorm, ative Mermaid em *Settings › Languages & Frameworks › Markdown*;
no VS Code, instale a extensão *Markdown Preview Mermaid Support* (`bierner.markdown-mermaid`); no
GitHub, ele aparece sozinho.

```mermaid
flowchart LR
    card(["Card<br/>monday · Jira · GitHub · Azure DevOps"]) --> tipo{"Qual o tipo<br/>do card?"}

    tipo -->|Feature| F1
    tipo -->|Bugfix| B1
    tipo -->|Hotfix| H1

    subgraph FEATURE["Feature · constrói certo"]
        direction LR
        F1["Brainstorming<br/>skill brainstorming"]
        F2["Fase 1 · docs<br/>negocio.md: RNs + cenários BDD<br/>tecnico.md · qa.md inicial<br/>validar --fase inicial"]
        F3["Implementação BDD<br/>testes dos cenários,<br/>depois o código"]
        F4["Fase 2 · docs<br/>qa.md final · rdm.md · pr.md<br/>monitoramento.md, se quiser<br/>validar --fase final"]
        F5["Entrega<br/>commit · commit-pr<br/>commit-main-local<br/>commit-develop-local"]
        F1 --> F2 --> F3 --> F4 --> F5
    end

    subgraph BUGFIX["Bugfix · corrige na causa"]
        direction LR
        B1["Causa raiz<br/>systematic-debugging<br/>sem brainstorming"]
        B2["Fase 1 · docs<br/>negocio.md curto<br/>tecnico.md com causa raiz<br/>qa.md com CT do bug<br/>teste falhando"]
        B3["Corrigir<br/>a causa, sem<br/>refatoração junto"]
        B4["Fase 2 · docs<br/>qa.md final · rdm.md · pr.md<br/>monitoramento.md, se quiser<br/>validar --fase final"]
        B5["Entrega<br/>mesmas skills de commit"]
        B1 --> B2 --> B3 --> B4 --> B5
    end

    subgraph HOTFIX["Hotfix · para o dano em produção"]
        direction LR
        H1["Reproduzir e conter<br/>systematic-debugging<br/>sem brainstorming"]
        H2["Fase 1 · docs<br/>só qa.md: CT do erro<br/>e smoke test<br/>teste falhando"]
        H3["Corrigir<br/>a menor mudança;<br/>o resto vira débito"]
        H4["Fase 2 · docs<br/>qa.md final<br/>rdm.md: janela imediata<br/>e rollback · pr.md<br/>monitoramento.md, se quiser<br/>validar --fase final"]
        H5["Deploy<br/>commit-pr: PR para<br/>main e develop"]
        H6["Fase 3 · pós-incidente<br/>negocio.md com Pós-incidente<br/>tecnico.md<br/>validar --fase pos-incidente"]
        H1 --> H2 --> H3 --> H4 --> H5 --> H6
    end

    F4 -.-> M1
    B4 -.-> M1
    H4 -.-> M1

    subgraph MONITORAMENTO["Monitoramento · opcional, pergunta na Fase 2"]
        direction LR
        M1{"Quer monitorar?"}
        M2{"Em qual<br/>ferramenta?"}
        M3["monitoramento.md<br/>sinais, monitores e alertas,<br/>acompanhamento pós-deploy"]
        M4["Sem monitoramento.md<br/>rdm.md: Monitoramento Não"]
        M1 -->|Sim| M2
        M1 -->|Não| M4
        M2 -->|Datadog| M3
        M2 -->|Sentry| M3
    end

    H6 -.->|se paliativo| DEF["Correção definitiva<br/>novo card de bugfix"]

    style FEATURE fill:#eaf0fb,stroke:#9db3e0
    style BUGFIX fill:#fcf1e4,stroke:#e0b98a
    style HOTFIX fill:#fbeaea,stroke:#e0a3a3
    style MONITORAMENTO fill:#eaf6ee,stroke:#9ccbab
    style DEF stroke-dasharray: 5 5
```

## Em todos os tipos

- **Onde ficam**: `docs-bhcosta90/<branch>/`, na raiz do repositório. Outros repositórios do card
  ficam em subpastas, sem `negocio.md`.
- **BDD**: cenários Gherkin com `@RNxx` no `negocio.md`; cada cenário vira um CT no `qa.md`, e
  cada CT, um teste automatizado.
- **Monitoramento**: na Fase 2, a skill pergunta se quer monitorar e em qual ferramenta (Datadog ou
  Sentry). Se sim, cria o `monitoramento.md` na raiz; a resposta fica no `rdm.md`.
- **Validador**: `node scripts/validar.mjs <pasta> --fase inicial|final|pos-incidente`. O tipo vem
  dos documentos ou do caminho. Cada fase só termina sem erros.
- **Fora do fluxo**: prints só quando pedir (`prints-medreview`). Specs e planos de outras skills
  vão para `docs-bhcosta90/`, nunca para `docs/superpowers/`.
