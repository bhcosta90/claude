# <id-do-card> <nome da feature>: monitoramento

- **Card**: <link do card>
- **Tipo**: Feature | Bugfix | Hotfix
- **Ferramenta**: Datadog | Sentry
- **Serviço / projeto**: <!-- Datadog: service e env. Sentry: organização, projeto e environment -->
- **Responsável por acompanhar**:
- **Atualizado em**: AAAA-MM-DD

## O que monitorar

<!--
O que pode dar errado com esta mudança e qual sinal mostra isso. Parta das RNs e do
Possível impacto do rdm.md. Bugfix e hotfix: o primeiro sinal é o erro original voltando.
-->

| RN | O que pode dar errado | Sinal | Monitor |
|---|---|---|---|
| RN01 | <falha possível> | <erro, latência, volume ou ausência de evento> | M01 |

## Instrumentação

<!--
O que o código precisa enviar para os sinais existirem, com caminhos reais, e se já existe ou foi
criado neste card. Datadog: logs estruturados, métricas, traces e tags (service, env, version).
Sentry: exceções capturadas, tags, contexto, release e environment.
Nunca envie dado pessoal, senha ou token, nem escreva DSN ou chave de API neste documento.
-->

## Monitores e alertas

<!--
Um bloco por monitor. A consulta precisa funcionar colada na ferramenta escolhida:
Datadog: consulta de monitor de métrica, log ou APM.
Sentry: filtro de issues ou condição do alerta (issue alert ou metric alert).
O limite vem do comportamento normal medido; sem medida, diga que é estimativa e quando revisar.
-->

### M01: <o que o monitor detecta>

- **Tipo de monitor**: <!-- Datadog: metric, log, APM. Sentry: issue alert, metric alert -->
- **Consulta**: `<consulta>`
- **Limite e janela**: <!-- ex.: mais de 5 erros em 5 minutos -->
- **Quem é avisado**: <!-- canal ou pessoa -->
- **O que fazer ao disparar**: <!-- primeiro passo da investigação; quando seguir o rollback do rdm.md -->
- **Status**: Pendente | Criado <!-- Criado: já existe na ferramenta; inclua o link -->

## Acompanhamento pós-deploy

<!-- Por quanto tempo olhar, com que frequência e o que comparar com antes do deploy -->

- [ ]

## Critério de encerramento

<!-- O que precisa ser verdade para parar de acompanhar de perto e quais monitores ficam de vez -->
