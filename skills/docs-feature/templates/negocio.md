# <id-do-card> <nome da feature>: documentação de negócio

- **Card**: <link do monday>
- **Branch**: `<branch>`
- **Tipo**: Feature | Bugfix | Hotfix
- **Atualizado em**: AAAA-MM-DD

## Contexto e problema

<!--
Qual dor ou oportunidade motiva a mudança.
Bugfix e hotfix: comportamento atual, comportamento esperado e como reproduzir.
-->

## Objetivo

<!-- Resultado esperado, mensurável quando possível -->

## Público / personas afetadas

## Escopo

### Entra

### Não entra

## Regras de negócio

<!-- Uma regra por linha, objetiva e verificável. Os IDs não mudam depois de criados: regra removida vira "RN03: removida (<motivo>)". -->

- **RN01**: <regra objetiva e verificável>

## Fluxo do usuário

1. <passo, do ponto de vista de quem usa>

## Cenários (critérios de aceite)

<!--
BDD em Gherkin, em português e sem jargão técnico: descreva o comportamento, não a tela nem o código.
Cada RN tem pelo menos um cenário, marcado com a tag da RN. Use "Esquema do Cenário" + "Exemplos"
quando a mesma regra variar só nos valores.
-->

```gherkin
# language: pt
Funcionalidade: <nome da feature>
  Como <persona>
  Quero <ação>
  Para <benefício>

  @RN01
  Cenário: <comportamento esperado em uma frase>
    Dado <contexto>
    Quando <ação>
    Então <resultado observável>

  @RN02
  Esquema do Cenário: <regra que varia por valor>
    Dado <contexto com "<valor>">
    Quando <ação>
    Então <resultado com "<esperado>">

    Exemplos:
      | valor | esperado |
      |       |          |
```

## Métricas de sucesso

<!-- Como saberemos que funcionou -->

## Riscos, premissas e dependências

## Dúvidas em aberto

<!-- O que ainda não foi decidido. Não invente: registre aqui e pergunte. -->

## Pós-incidente

<!-- Só em hotfix, na fase 3. Em feature e bugfix: "Não se aplica: <tipo>". -->

- **Linha do tempo**: <!-- quando começou, quando foi percebido, quando foi corrigido -->
- **Quem foi afetado**: <!-- usuários, volume, dados -->
- **Causa raiz**: <!-- em linguagem de negócio; o detalhe técnico fica no tecnico.md -->
- **Por que escapou**: <!-- teste, revisão ou monitoramento que faltou -->
- **Ações para não repetir**: <!-- com responsável; correção definitiva vira card de bugfix -->
