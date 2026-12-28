# <id-do-card> <nome da feature>: roteiro de QA

- **Card**: <link do monday>
- **Branch**: `<branch>`
- **Tipo**: Feature | Bugfix | Hotfix
- **Versão**: Inicial | Final <!-- Inicial: brainstorming. Final: após a implementação -->
- **Atualizado em**: AAAA-MM-DD

## Pré-requisitos

- **Ambiente**:
- **Usuários / perfis de teste**:
- **Massa de dados**:
- **Flags habilitadas**:

## Casos de teste

<!--
Cobertura: caminho feliz; cenários negativos e mensagens de erro;
casos de borda (valores limite, campos vazios, caracteres especiais, volume alto);
permissões (cada perfil); regressão de funcionalidades vizinhas;
plataformas (web/mobile/navegadores), quando aplicável.
Bugfix e hotfix: um CT reproduz o erro original.
Cada CT é um cenário BDD. Todo cenário do negocio.md vira pelo menos um CT; os CTs extras
(borda, permissão, regressão) seguem o mesmo formato.
Na versão inicial, o cenário descreve o comportamento e marca como `A definir após implementação`
o que depende do código. Na final, os passos citam as telas, botões e mensagens reais.
-->

### CT01: <título do cenário>

- **Regra de negócio coberta**: RN01
- **Prioridade**: Alta | Média | Baixa

```gherkin
Cenário: <título do cenário>
  Dado <pré-condição: perfil, dados, flags>
  E <mais contexto, se precisar>
  Quando <ação de quem usa>
  Então <resultado observável>
  E <mais um resultado, se precisar>
```

- **Status**: Não executado | Passou | Falhou <!-- versão final -->
- **Evidência**: <!-- versão final: teste automatizado, consulta ou `prints/<arquivo>.png`, se houver print -->

## Matriz de rastreabilidade

<!-- Toda RN do negocio.md precisa de pelo menos um CT -->

| RN | Casos de teste |
|---|---|
| RN01 | CT01 |

## Checklist de smoke test pós-deploy

- [ ]
