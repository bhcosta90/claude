# <id-do-card> <nome da feature>: requisição de mudança

- **Card**: <link do card>
- **Tipo**: Feature | Bugfix | Hotfix
- **Risco**: Baixo | Médio | Alto <!-- e o motivo em uma frase -->
- **Monitoramento**: Datadog | Sentry | Não <!-- Datadog ou Sentry: detalhes no monitoramento.md -->
- **Responsável pelo deploy**:
- **Janela sugerida**: <!-- ex.: horário de menor uso; hotfix: imediato -->

## Descrição

<!-- O que foi feito de fato, em nível de negócio e sem jargão técnico -->

## Possível impacto

<!-- Quem ou o que pode ser afetado -->

## Prova do impacto ou de que não há impacto

<!-- Testes, consultas, comparação antes/depois, escopo isolado; cite os CTs do qa.md e os prints, se houver -->

## Solução

<!-- Como o problema foi resolvido -->

## Plano de implementação

<!-- Passos do deploy, na ordem, incluindo migrations, flags e outros repositórios -->

## Validação pós-deploy

<!-- O que conferir em produção logo depois; pode referenciar o smoke test do qa.md e os monitores do monitoramento.md -->

## Plano de rollback

- **Quando voltar atrás**: <!-- sinais objetivos: erro X, métrica Y, reclamação Z -->
- **Como voltar atrás**: <!-- passos; o que acontece com dados já gravados -->
