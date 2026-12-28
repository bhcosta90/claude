#!/usr/bin/env node
// Confere a consistência dos documentos de docs-bhcosta90/<branch>/.
//
//   node validar.mjs <pasta> [--fase inicial|final|pos-incidente] [--tipo feature|bugfix|hotfix]
//
// Sem --fase, a fase vem do campo **Versão** do qa.md da raiz (Final → final; senão inicial).
// Sem --tipo, o tipo vem do campo **Tipo** dos documentos ou do caminho (…/hotfix/…, …/bugfix/…).
// Sai com código 1 se houver erro. Avisos não falham.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const IMAGEM = /[\w./-]+\.(?:png|jpe?g|gif|webp)\b/gi;
const PENDENTE = /A definir após implementação/i;

// Trechos dos modelos que indicam campo ainda não preenchido.
const MARCADORES = [
  'AAAA-MM-DD',
  '<link do card>',
  '<branch>',
  'Inicial | Final',
  'Feature | Bugfix | Hotfix',
  'Alta | Média | Baixa',
  'Baixo | Médio | Alto',
  'Pendente | Aplicado',
  'Pendente | Criado',
  'Datadog | Sentry',
  'Não executado | Passou | Falhou',
];

/** Remove comentários HTML, mantendo as quebras de linha. */
export function semComentarios(texto) {
  return texto.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ''));
}

/** Linhas fora de blocos ``` com o número original (1-based). */
function linhasForaDeCodigo(texto) {
  const linhas = [];
  let dentro = false;
  texto.split('\n').forEach((linha, i) => {
    if (/^\s*(```|~~~)/.test(linha)) {
      dentro = !dentro;
      return;
    }
    if (!dentro) linhas.push({ n: i + 1, linha });
  });
  return linhas;
}

/** Títulos markdown fora de blocos de código. */
export function titulos(texto) {
  return linhasForaDeCodigo(texto)
    .map(({ n, linha }) => {
      const m = /^(#{1,6})\s+(.*?)\s*$/.exec(linha);
      return m && { n, nivel: m[1].length, texto: m[2] };
    })
    .filter(Boolean);
}

/** RNs definidas no negocio.md: linhas que começam com **RNxx. */
export function regrasDefinidas(texto) {
  const ativas = new Set();
  const removidas = new Set();
  const repetidas = [];
  const todas = new Set();
  for (const linha of semComentarios(texto).split('\n')) {
    const m = /^\s*[-*]\s+\*\*(RN\d+)\b/.exec(linha);
    if (!m) continue;
    const rn = m[1];
    if (todas.has(rn)) repetidas.push(rn);
    todas.add(rn);
    if (/removid[ao]/i.test(linha)) removidas.add(rn);
    else ativas.add(rn);
  }
  return { ativas, removidas, todas, repetidas };
}

export function regrasCitadas(texto) {
  return new Set(semComentarios(texto).match(/\bRN\d+\b/g) ?? []);
}

/** Casos de teste do qa.md: cada título CTxx e o texto até o próximo título de mesmo nível ou acima. */
export function casosDeTeste(texto) {
  const limpo = semComentarios(texto);
  const linhas = limpo.split('\n');
  const ts = titulos(limpo);
  return ts
    .map((t, i) => {
      const m = /^(CT\d+)\b/.exec(t.texto);
      if (!m) return null;
      const fim = ts.slice(i + 1).find((o) => o.nivel <= t.nivel);
      const corpo = linhas.slice(t.n, fim ? fim.n - 1 : linhas.length).join('\n');
      return { id: m[1], titulo: t.texto, corpo };
    })
    .filter(Boolean);
}

export function campo(corpo, nome) {
  const m = new RegExp(`^\\s*[-*]\\s+\\*\\*${nome}\\*\\*:?\\s*(.*)$`, 'mi').exec(corpo);
  return m ? m[1].trim() : null;
}

/** Linhas da matriz de rastreabilidade: | RNxx | CTs ou outra cobertura (ex.: testes automatizados) |. */
export function matriz(texto) {
  const linhas = [];
  for (const { linha } of linhasForaDeCodigo(semComentarios(texto))) {
    const m = /^\s*\|\s*(RN\d+)\b[^|]*\|(.*)$/.exec(linha);
    if (!m) continue;
    const cobertura = m[2].replace(/\|\s*$/, '').trim();
    linhas.push({ rn: m[1], cts: cobertura.match(/\bCT\d+\b/g) ?? [], cobertura });
  }
  return linhas;
}

/** Seções sem conteúdo: título seguido só de linhas vazias/comentários antes de um título de mesmo nível ou acima. */
export function secoesVazias(texto) {
  const limpo = semComentarios(texto);
  const linhas = limpo.split('\n');
  const ts = titulos(limpo);
  return ts
    .filter((t, i) => {
      if (t.nivel === 1) return false;
      const prox = ts[i + 1];
      if (prox && prox.nivel > t.nivel) return false;
      const corpo = linhas.slice(t.n, prox ? prox.n - 1 : linhas.length);
      return corpo.every((l) => l.trim() === '');
    })
    .map((t) => t.texto);
}

function arquivosMd(pasta) {
  return readdirSync(pasta)
    .filter((f) => f.endsWith('.md') && statSync(join(pasta, f)).isFile())
    .map((f) => join(pasta, f));
}

function subpastasDeRepositorio(raiz) {
  return readdirSync(raiz)
    .map((f) => join(raiz, f))
    .filter((p) => statSync(p).isDirectory() && basename(p) !== 'prints');
}

function imagensEm(pasta) {
  const prints = join(pasta, 'prints');
  if (!existsSync(prints)) return [];
  return readdirSync(prints)
    .filter((f) => /\.(png|jpe?g|gif|webp)$/i.test(f))
    .map((f) => `prints/${f}`);
}

export function faseDoQa(raiz) {
  const qa = join(raiz, 'qa.md');
  if (!existsSync(qa)) return 'inicial';
  const versao = campo(semComentarios(readFileSync(qa, 'utf8')), 'Versão') ?? '';
  return /^final\b/i.test(versao) ? 'final' : 'inicial';
}

export const FASES = ['inicial', 'final', 'pos-incidente'];
export const TIPOS = ['feature', 'bugfix', 'hotfix'];

/** Tipo pelo campo **Tipo** (negocio, rdm, qa) ou, sem ele, pelo caminho da pasta. */
export function tipoDaPasta(raiz) {
  for (const f of ['negocio.md', 'rdm.md', 'qa.md']) {
    const caminho = join(raiz, f);
    if (!existsSync(caminho)) continue;
    const valor = campo(semComentarios(readFileSync(caminho, 'utf8')), 'Tipo') ?? '';
    if (valor.includes('|')) continue; // ainda é o texto do modelo
    const m = /\b(feature|bugfix|hotfix)\b/i.exec(valor);
    if (m) return m[1].toLowerCase();
  }
  const partes = resolve(raiz).split(sep);
  return TIPOS.find((t) => partes.includes(t)) ?? 'feature';
}

/** Documentos obrigatórios por tipo e fase: [raiz, pasta de outro repositório]. */
export function obrigatorios(tipo, fase) {
  const entrega = ['rdm.md', 'pr.md'];
  if (tipo === 'hotfix') {
    if (fase === 'inicial') return [['qa.md'], []];
    if (fase === 'final') return [['qa.md', ...entrega], entrega];
  }
  const base = ['negocio.md', 'tecnico.md', 'qa.md'];
  return fase === 'inicial' ? [base, ['tecnico.md']] : [[...base, ...entrega], ['tecnico.md', ...entrega]];
}

/** Ferramenta citada num campo ("Datadog" ou "Sentry"); null se for outra coisa ou o texto do modelo. */
function ferramentaEm(caminho, nomeDoCampo) {
  if (!existsSync(caminho)) return null;
  const valor = campo(semComentarios(readFileSync(caminho, 'utf8')), nomeDoCampo) ?? '';
  if (valor.includes('|')) return null;
  return /\b(datadog|sentry)\b/i.exec(valor)?.[1].toLowerCase() ?? null;
}

/** O monitoramento.md é opcional, mas precisa bater com o campo **Monitoramento** do rdm.md. */
function errosDeMonitoramento(raiz) {
  const doc = join(raiz, 'monitoramento.md');
  const noRdm = ferramentaEm(join(raiz, 'rdm.md'), 'Monitoramento');
  if (!existsSync(doc)) {
    return noRdm ? [`monitoramento.md: não existe, mas o rdm.md diz que o monitoramento é no ${noRdm}`] : [];
  }
  const noDoc = ferramentaEm(doc, 'Ferramenta');
  if (!noDoc) return ['monitoramento.md: Ferramenta não preenchida (Datadog ou Sentry)'];
  if (noDoc !== noRdm) {
    return [`monitoramento.md: usa ${noDoc}, mas o campo Monitoramento do rdm.md não diz o mesmo`];
  }
  return [];
}

/** Texto de uma seção (sem comentários e sem campos "- **X**:" vazios), até o próximo título de mesmo nível ou acima. */
export function conteudoDaSecao(texto, nome) {
  const limpo = semComentarios(texto);
  const linhas = limpo.split('\n');
  const ts = titulos(limpo);
  const i = ts.findIndex((t) => t.texto.toLowerCase().startsWith(nome.toLowerCase()));
  if (i === -1) return null;
  const fim = ts.slice(i + 1).find((o) => o.nivel <= ts[i].nivel);
  return linhas
    .slice(ts[i].n, fim ? fim.n - 1 : linhas.length)
    .filter((l) => !/^\s*[-*]\s+\*\*[^*]+\*\*:?\s*$/.test(l))
    .join('\n')
    .trim();
}

export function validar(raiz, { fase, tipo } = {}) {
  const erros = [];
  const avisos = [];
  const rel = (p) => relative(raiz, p) || '.';

  if (!existsSync(raiz) || !statSync(raiz).isDirectory()) {
    return { fase, tipo, erros: [`pasta não encontrada: ${raiz}`], avisos };
  }

  fase ??= faseDoQa(raiz);
  tipo ??= tipoDaPasta(raiz);
  // Nas fases final e pós-incidente, o que estava pendente vira erro.
  const final = fase !== 'inicial';
  if (fase === 'pos-incidente' && tipo !== 'hotfix') {
    erros.push(`a fase pós-incidente só existe para hotfix (tipo detectado: ${tipo})`);
  }
  const [obrigRaiz, obrigRepo] = obrigatorios(tipo, fase);

  // negocio.md: única fonte das RNs. Hotfix só o cria no pós-incidente; sem ele, as RNs não são conferidas.
  const negocioPath = join(raiz, 'negocio.md');
  let rns = null;
  if (existsSync(negocioPath)) {
    const negocio = readFileSync(negocioPath, 'utf8');
    rns = regrasDefinidas(negocio);
    if (rns.todas.size === 0) erros.push('negocio.md: nenhuma regra **RNxx** definida');
    for (const rn of rns.repetidas) erros.push(`negocio.md: ${rn} definida mais de uma vez`);
    if (fase === 'pos-incidente') {
      const pos = conteudoDaSecao(negocio, 'Pós-incidente');
      if (!pos || /^não se aplica/i.test(pos)) erros.push('negocio.md: seção Pós-incidente não preenchida');
    }
  }

  if (final) erros.push(...errosDeMonitoramento(raiz));

  const pastas = [raiz, ...subpastasDeRepositorio(raiz)];
  const cobertas = new Set();

  for (const pasta of pastas) {
    const ehRaiz = pasta === raiz;
    const nome = (f) => rel(join(pasta, f));

    if (!ehRaiz && existsSync(join(pasta, 'negocio.md'))) {
      erros.push(`${nome('negocio.md')}: não crie negocio.md em pasta de repositório; as RNs ficam só no da raiz`);
    }

    for (const f of ehRaiz ? obrigRaiz : obrigRepo) {
      if (!existsSync(join(pasta, f))) (ehRaiz ? erros : avisos).push(`${nome(f)}: não existe`);
    }

    const referenciadas = new Set();

    for (const arquivo of arquivosMd(pasta)) {
      const r = rel(arquivo);
      const texto = readFileSync(arquivo, 'utf8');
      const limpo = semComentarios(texto);

      if (rns && basename(arquivo) !== 'negocio.md') {
        for (const rn of regrasCitadas(texto)) {
          if (!rns.todas.has(rn)) erros.push(`${r}: cita ${rn}, que não existe no negocio.md`);
        }
      }

      for (const img of limpo.match(IMAGEM) ?? []) referenciadas.add(img.replace(/^\.\//, ''));

      if (final && PENDENTE.test(limpo)) erros.push(`${r}: ainda tem "A definir após implementação"`);

      for (const m of MARCADORES) {
        if (!limpo.includes(m)) continue;
        if (!final && m === 'Não executado | Passou | Falhou') continue;
        (final ? erros : avisos).push(`${r}: campo do modelo não preenchido ("${m}")`);
      }

      for (const s of secoesVazias(texto)) {
        avisos.push(`${r}: seção "${s}" vazia; preencha ou escreva "Não se aplica: <motivo>"`);
      }

      if (basename(arquivo) !== 'qa.md') continue;

      const cts = casosDeTeste(texto);
      if (cts.length === 0) erros.push(`${r}: nenhum caso de teste (### CTxx)`);
      const vistos = new Set();
      for (const ct of cts) {
        if (vistos.has(ct.id)) erros.push(`${r}: ${ct.id} aparece mais de uma vez`);
        vistos.add(ct.id);

        const citadas = regrasCitadas(ct.corpo);
        if (rns && citadas.size === 0) avisos.push(`${r} › ${ct.id}: não cita nenhuma RN`);
        for (const rn of citadas) cobertas.add(rn);

        if (!/\b(Dado|Quando|Então)\b/.test(ct.corpo)) {
          avisos.push(`${r} › ${ct.id}: não está no formato BDD (Dado / Quando / Então)`);
        }

        if (!final) continue;
        const status = campo(ct.corpo, 'Status');
        if (!status || status.includes('|')) {
          erros.push(`${r} › ${ct.id}: Status não preenchido (Passou, Falhou ou Não executado)`);
        } else if (/falhou/i.test(status)) {
          avisos.push(`${r} › ${ct.id}: Falhou; confira se isso foi avisado`);
        } else if (/não executado/i.test(status)) {
          avisos.push(`${r} › ${ct.id}: Não executado`);
        }
        const evidencia = campo(ct.corpo, 'Evidência');
        if (!evidencia) erros.push(`${r} › ${ct.id}: Evidência não preenchida`);
        for (const img of evidencia?.match(IMAGEM) ?? []) {
          if (!existsSync(join(pasta, img))) erros.push(`${r} › ${ct.id}: evidência ${img} não existe`);
        }
      }

      const porId = new Map(cts.map((c) => [c.id, c]));
      for (const linha of matriz(texto)) {
        // Linha da matriz com conteúdo conta como cobertura (ex.: só testes automatizados).
        if (linha.cobertura) cobertas.add(linha.rn);
        for (const id of linha.cts) {
          const caso = porId.get(id);
          if (!caso) erros.push(`${r}: a matriz cita ${id}, que não existe neste qa.md`);
          else if (!regrasCitadas(caso.corpo).has(linha.rn)) {
            avisos.push(`${r}: a matriz liga ${linha.rn} a ${id}, mas ${id} não cita ${linha.rn}`);
          }
        }
      }
    }

    for (const img of imagensEm(pasta)) {
      if (!referenciadas.has(img)) avisos.push(`${rel(join(pasta, img))}: print sem referência nos documentos`);
    }
  }

  for (const rn of rns?.ativas ?? []) {
    if (!cobertas.has(rn)) erros.push(`${rn}: nenhum CT cobre esta regra`);
  }

  return { fase, tipo, erros, avisos };
}

function principal(argv) {
  const args = argv.slice(2);
  const opcao = (nome, validos) => {
    const i = args.indexOf(nome);
    if (i === -1) return undefined;
    const valor = args[i + 1];
    args.splice(i, 2);
    if (!validos.includes(valor)) throw new Error(`Use ${nome} ${validos.join('|')}`);
    return valor;
  };
  let fase;
  let tipo;
  try {
    fase = opcao('--fase', FASES);
    tipo = opcao('--tipo', TIPOS);
  } catch (e) {
    console.error(e.message);
    return 2;
  }
  const [pasta] = args;
  if (!pasta) {
    console.error('Uso: node validar.mjs <docs-bhcosta90/<branch>> [--fase inicial|final|pos-incidente] [--tipo feature|bugfix|hotfix]');
    return 2;
  }

  const r = validar(pasta, { fase, tipo });
  const { erros, avisos } = r;
  console.log(`${pasta} (${r.tipo ?? '?'}, fase ${r.fase ?? '?'})`);
  if (erros.length) console.log(`\nErros (${erros.length}):\n${erros.map((e) => `  - ${e}`).join('\n')}`);
  if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n${avisos.map((a) => `  - ${a}`).join('\n')}`);
  if (!erros.length && !avisos.length) console.log('Tudo certo.');
  return erros.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = principal(process.argv);
}
