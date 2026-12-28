import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { casosDeTeste, regrasDefinidas, secoesVazias, tipoDaPasta, validar } from './validar.mjs';

const NEGOCIO = `# 1 X: documentação de negócio

- **Tipo**: Feature

## Regras de negócio

- **RN01**: regra um
- **RN02 (Q2)**: regra dois
- **RN03**: removida (fora do escopo)
`;

const TECNICO = `# 1 X: documentação técnica

## Visão geral da solução

Texto.
`;

const ct = (id, rn, extra = '') => `### ${id}: título

- **Regra de negócio coberta**: ${rn}
- **Prioridade**: Alta

\`\`\`gherkin
Cenário: título
  Dado algo
  Quando faço
  Então vejo
\`\`\`
${extra}
`;

const qa = (versao, cts, matriz = '| RN01 | CT01 |') => `# 1 X: roteiro de QA

- **Versão**: ${versao}

## Casos de teste

${cts}

## Matriz de rastreabilidade

| RN | Casos de teste |
|---|---|
${matriz}
`;

const FINAL_CT = (id, rn, evidencia = 'teste `tests/XTest.php`') =>
  ct(id, rn, `- **Status**: Passou\n- **Evidência**: ${evidencia}\n`);

let raiz;
const escrever = (arquivo, texto) => {
  const caminho = join(raiz, arquivo);
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, texto);
};

beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'fluxo-tarefa-'));
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

describe('parsers', () => {
  it('lê RNs ativas, removidas e repetidas', () => {
    const r = regrasDefinidas(`${NEGOCIO}- **RN01**: de novo\n`);
    assert.deepEqual([...r.ativas], ['RN01', 'RN02']);
    assert.deepEqual([...r.removidas], ['RN03']);
    assert.deepEqual(r.repetidas, ['RN01']);
  });

  it('ignora # dentro de bloco de código ao achar CTs', () => {
    const texto = `## Casos\n\n### CT01: a\n\n\`\`\`gherkin\n# language: pt\nCenário: a\n\`\`\`\n\n#### CT02: b\n\nx\n`;
    const cts = casosDeTeste(texto);
    assert.deepEqual(cts.map((c) => c.id), ['CT01', 'CT02']);
    assert.match(cts[0].corpo, /language/);
  });

  it('acha seção vazia, mas não a que só tem subseções', () => {
    const texto = `# T\n\n## Escopo\n\n### Entra\n\nalgo\n\n## Vazia\n\n<!-- só comentário -->\n\n## Cheia\n\nok\n`;
    assert.deepEqual(secoesVazias(texto), ['Vazia']);
  });
});

describe('validar', () => {
  it('aceita a fase inicial completa', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', TECNICO);
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01') + ct('CT02', 'RN02'), '| RN01 | CT01 |\n| RN02 | CT02 |'));
    const r = validar(raiz);
    assert.equal(r.fase, 'inicial');
    assert.deepEqual(r.erros, []);
  });

  it('acusa RN sem CT, RN inexistente e CT da matriz que não existe', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', `${TECNICO}\nTrata a RN09.\n`);
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01'), '| RN01 | CT01, CT07 |'));
    const { erros } = validar(raiz);
    assert.ok(erros.some((e) => e.startsWith('RN02: nenhum CT')));
    assert.ok(!erros.some((e) => e.startsWith('RN03')), 'RN removida não precisa de CT');
    assert.ok(erros.some((e) => e.includes('tecnico.md: cita RN09')));
    assert.ok(erros.some((e) => e.includes('matriz cita CT07')));
  });

  it('aceita RN coberta só na matriz e avisa matriz que contradiz o CT', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', TECNICO);
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01'), '| RN01 | CT01 |\n| RN02 | CT01 e testes automatizados |'));
    const { erros, avisos } = validar(raiz);
    assert.ok(!erros.some((e) => e.startsWith('RN02')), erros.join('\n'));
    assert.ok(avisos.some((a) => a.includes('liga RN02 a CT01')));
  });

  it('acusa negocio.md em pasta de repositório', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', TECNICO);
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01') + ct('CT02', 'RN02')));
    escrever('api/tecnico.md', TECNICO);
    escrever('api/negocio.md', NEGOCIO);
    assert.ok(validar(raiz).erros.some((e) => e.startsWith('api/negocio.md')));
  });

  it('na fase final exige rdm, pr, status, evidência e nada pendente', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', `${TECNICO}\nA definir após implementação\n`);
    escrever('qa.md', qa('Final', ct('CT01', 'RN01') + FINAL_CT('CT02', 'RN02', '`prints/ct02.png`')));
    const { fase, erros } = validar(raiz);
    assert.equal(fase, 'final');
    for (const esperado of [
      'rdm.md: não existe',
      'pr.md: não existe',
      'tecnico.md: ainda tem',
      'CT01: Status não preenchido',
      'CT01: Evidência não preenchida',
      'CT02: evidência prints/ct02.png não existe',
    ]) {
      assert.ok(erros.some((e) => e.includes(esperado)), `faltou: ${esperado}\n${erros.join('\n')}`);
    }
  });

  it('aceita a fase final completa, com e sem print', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', TECNICO);
    escrever('rdm.md', '# R\n\n## Descrição\n\nok\n');
    escrever('pr.md', '# Título\n\nok\n');
    escrever('prints/ct02.png', 'x');
    escrever('qa.md', qa('Final', FINAL_CT('CT01', 'RN01') + FINAL_CT('CT02', 'RN02', '`prints/ct02.png`')));
    const { erros, avisos } = validar(raiz);
    assert.deepEqual(erros, []);
    assert.deepEqual(avisos, []);
  });

  it('monitoramento é opcional, mas precisa bater com o rdm.md', () => {
    const rdm = (valor) => escrever('rdm.md', `# R\n\n- **Monitoramento**: ${valor}\n`);
    const doc = (valor) => escrever('monitoramento.md', `# M\n\n- **Ferramenta**: ${valor}\n`);
    const erros = () => validar(raiz, { tipo: 'hotfix' }).erros;
    escrever('qa.md', qa('Final', FINAL_CT('CT01', 'RN01'), ''));
    escrever('pr.md', '# P\n\nok\n');

    rdm('Não');
    assert.deepEqual(erros(), []);
    rdm('Sentry');
    assert.ok(erros().some((e) => e.startsWith('monitoramento.md: não existe')));
    doc('Sentry');
    assert.deepEqual(erros(), []);
    doc('Datadog');
    assert.ok(erros().some((e) => e.includes('usa datadog')));
    rdm('Não');
    assert.ok(erros().some((e) => e.includes('usa datadog')));
    doc('');
    assert.ok(erros().some((e) => e.includes('Ferramenta não preenchida')));
    rdm('Datadog | Sentry | Não');
    assert.ok(erros().some((e) => e.startsWith('rdm.md: campo do modelo não preenchido')));
  });

  it('avisa print sem referência e CT fora do formato BDD', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', TECNICO);
    escrever('prints/solto.png', 'x');
    escrever('qa.md', qa('Inicial', '### CT01: a\n\n- **Regra**: RN01\n- **Passos**: clicar\n' + ct('CT02', 'RN02')));
    const { avisos } = validar(raiz);
    assert.ok(avisos.some((a) => a.includes('prints/solto.png')));
    assert.ok(avisos.some((a) => a.includes('CT01: não está no formato BDD')));
  });

  it('descobre o tipo pelo campo Tipo ou pelo caminho', () => {
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01')).replace('- **Versão**', '- **Tipo**: Bugfix\n- **Versão**'));
    assert.equal(tipoDaPasta(raiz), 'bugfix');
    const hotfix = join(raiz, 'docs-bhcosta90', 'hotfix', '123');
    mkdirSync(hotfix, { recursive: true });
    assert.equal(tipoDaPasta(hotfix), 'hotfix');
    assert.equal(tipoDaPasta(join(raiz, 'docs-bhcosta90')), 'feature');
  });

  it('hotfix inicial só exige o qa.md e não confere RN sem negocio.md', () => {
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01'), ''));
    const { erros, avisos } = validar(raiz, { tipo: 'hotfix' });
    assert.deepEqual(erros, []);
    assert.ok(!avisos.some((a) => a.includes('não cita nenhuma RN')));
  });

  it('hotfix final exige rdm e pr, mas não negocio nem tecnico', () => {
    escrever('qa.md', qa('Final', FINAL_CT('CT01', 'RN01'), ''));
    const { erros } = validar(raiz, { tipo: 'hotfix' });
    assert.deepEqual(erros.sort(), ['pr.md: não existe', 'rdm.md: não existe']);
  });

  it('pós-incidente exige negocio, tecnico e a seção Pós-incidente preenchida', () => {
    escrever('qa.md', qa('Final', FINAL_CT('CT01', 'RN01') + FINAL_CT('CT02', 'RN02'), ''));
    escrever('rdm.md', '# R\n\nok\n');
    escrever('pr.md', '# P\n\nok\n');
    let { erros } = validar(raiz, { tipo: 'hotfix', fase: 'pos-incidente' });
    assert.ok(erros.includes('negocio.md: não existe'));
    assert.ok(erros.includes('tecnico.md: não existe'));

    escrever('tecnico.md', TECNICO);
    escrever('negocio.md', `${NEGOCIO}\n## Pós-incidente\n\n- **Causa raiz**:\n- **Por que escapou**:\n`);
    ({ erros } = validar(raiz, { tipo: 'hotfix', fase: 'pos-incidente' }));
    assert.deepEqual(erros, ['negocio.md: seção Pós-incidente não preenchida']);

    escrever('negocio.md', `${NEGOCIO}\n## Pós-incidente\n\n- **Causa raiz**: índice ausente\n`);
    assert.deepEqual(validar(raiz, { tipo: 'hotfix', fase: 'pos-incidente' }).erros, []);
  });

  it('recusa pós-incidente fora de hotfix', () => {
    escrever('negocio.md', NEGOCIO);
    escrever('tecnico.md', TECNICO);
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01') + ct('CT02', 'RN02')));
    const { erros } = validar(raiz, { tipo: 'bugfix', fase: 'pos-incidente' });
    assert.ok(erros.some((e) => e.startsWith('a fase pós-incidente só existe para hotfix')));
  });

  it('campo de modelo é aviso na inicial e erro na final', () => {
    escrever('negocio.md', `${NEGOCIO}\n- **Atualizado em**: AAAA-MM-DD\n`);
    escrever('tecnico.md', TECNICO);
    escrever('qa.md', qa('Inicial', ct('CT01', 'RN01') + ct('CT02', 'RN02')));
    assert.ok(validar(raiz).avisos.some((a) => a.includes('AAAA-MM-DD')));
    assert.ok(validar(raiz, { fase: 'final' }).erros.some((e) => e.includes('AAAA-MM-DD')));
  });
});
