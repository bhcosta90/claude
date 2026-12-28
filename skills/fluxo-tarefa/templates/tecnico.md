# <id-do-card> <nome da feature>: documentação técnica

- **Card**: <link do card>
- **Branch**: `<branch>`
- **Atualizado em**: AAAA-MM-DD

## Causa raiz

<!--
Bugfix e hotfix: o que causava o erro, com caminho do código, e por que a correção resolve.
Hotfix paliativo: diga o que fica para a correção definitiva. Feature: "Não se aplica: feature".
-->

## Visão geral da solução

## Decisões

<!-- Uma subseção por decisão relevante, no formato ADR curto. -->

### D01: <decisão em uma frase>

- **Contexto**: <o que forçou a decisão>
- **Decisão**: <o que foi escolhido>
- **Alternativas descartadas**: <alternativa: motivo>
- **Consequências**: <o que fica mais fácil, mais difícil ou fica como débito>

## Componentes afetados

<!-- Arquivos, módulos e serviços, com caminhos reais do código -->

## Modelo de dados

<!-- Tabelas e campos novos ou alterados, migrations -->

## Contratos de API

<!-- Endpoints, payloads de request/response, códigos de erro -->

## Integrações externas e eventos

<!-- Filas, webhooks, analytics/Mixpanel -->

## Regras de negócio → implementação

| RN | Onde é tratada |
|---|---|
| RN01 | `<caminho/do/arquivo>` |

## Segurança e permissões

## Performance e escalabilidade

## Observabilidade

<!-- Logs, métricas, alertas. Se houver monitoramento.md, só referencie -->

## Estratégia de testes automatizados (BDD)

<!--
Os testes nascem dos cenários do negocio.md, antes do código (de fora para dentro):
o teste tem o nome do cenário e a estrutura Dado / Quando / Então (arrange / act / assert).
Diga a camada de cada um (feature/integração, unitário, e2e).
-->

| Cenário (negocio.md) | RN | Teste | Camada |
|---|---|---|---|
| <título do cenário> | RN01 | `<caminho/do/teste>` › `<nome do teste>` | Feature |

## Plano de rollout e rollback

<!-- Feature flag, migração de dados, ordem de deploy -->

## Débitos técnicos e pendências
