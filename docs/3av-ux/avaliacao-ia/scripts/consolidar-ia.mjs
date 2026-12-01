// Junta a avaliação simulada por IA (participantes, log da árvore, heurísticas) num relatório Markdown.
// Uso: node .expo/av3/consolidar-ia.mjs <saida.md>
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

const dir = '.expo/av3/ia';
const saida = process.argv[2] || `${dir}/resultados.md`;
const lerPasta = (p) => (existsSync(p) ? readdirSync(p).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${p}/${f}`, 'utf8'))) : []);
const parts = lerPasta(`${dir}/participantes`);
const heur = lerPasta(`${dir}/heuristica`);
const log = existsSync(`${dir}/arvore-log.jsonl`)
  ? readFileSync(`${dir}/arvore-log.jsonl`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((e) => e.pid.startsWith('IA-'))
  : [];

// Mesmas zonas e tarefas do kit (pontos de 390 × 844; os prints têm o dobro em px).
const AB_ZONES = {
  A: { codigo: { x: 20, y: 610, w: 350, h: 48 }, criar: { x: 44, y: 490, w: 302, h: 56 } },
  B: { codigo: { x: 44, y: 490, w: 302, h: 56 }, criar: { x: 44, y: 566, w: 302, h: 56 } },
};
const TAREFAS = {
  t1: ['Um amigo quer entrar no seu grupo. Onde você pega o convite?', ['Convidar']],
  t2: ['Ver só os rachas que ainda têm vaga.', ['Filtro: Com vaga']],
  t3: ['Marcar que o Bruno pagou em dinheiro.', ['Confirmados e pagamentos']],
  t4: ['Dividir os times 10 minutos antes.', ['Times']],
  t5: ['Apagar a conta ou baixar os dados.', ['Privacidade e conta']],
  t6: ['Dar nota para quem jogou bem.', ['Avaliar jogadores']],
  t7: ['Cadastrar a chave Pix do racha.', ['Pix do racha']],
};
const CATS = ['Grupos', 'Agenda', 'Perfil', 'Outro lugar'];
const HOJE = {
  'Convidar amigos': ['Grupos'], 'Criar um racha': ['Grupos', 'Agenda'], 'Confirmar que vou jogar': ['Agenda'],
  'Sortear os times': ['Agenda'], 'Marcar quem já pagou': ['Agenda'], 'Cadastrar a chave Pix': ['Agenda'],
  'Dar nota aos jogadores': ['Grupos'], 'Ver quem está no grupo': ['Grupos'], 'Lista de espera': ['Agenda'],
  'Trocar a senha': ['Perfil'], 'Apagar minha conta': ['Perfil'], 'Número da camisa e posição': ['Perfil'],
};
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ');
const L = [];

L.push('# Avaliação simulada por IA', '');
L.push('> **Isto não é teste com usuários.** Os participantes abaixo são personagens fictícios simulados por agentes de IA, cada um com um perfil, e os avaliadores heurísticos também são agentes de IA. Os testes seguem exatamente as tarefas do kit da 3ª AV. Serve para prever problemas e testar o kit, não substitui teste com pessoas reais.', '');
L.push(`Gerado em ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} a partir de \`.expo/av3/ia/\`.`, '');

// Participantes
L.push('## Participantes simulados', '', '| Código | Perfil | Idade | Joga | Organiza | Versão A/B |', '| --- | --- | --- | --- | --- | --- |');
for (const p of parts) L.push(`| ${p.pid} | ${esc(p.perfil?.resumo)} | ${p.perfil?.idade ?? ''} | ${p.perfil?.joga ?? ''} | ${p.perfil?.organiza ?? ''} | ${p.ab?.variante ?? ''} |`);
L.push('');

// 5 segundos
const ent = parts.map((p) => p.cinco?.entendeu);
L.push('## Teste de 5 segundos', '', `Entenderam o propósito: ${ent.filter((x) => x === 'sim').length} sim, ${ent.filter((x) => x === 'mais ou menos').length} mais ou menos, ${ent.filter((x) => x === 'não').length} não (n = ${parts.length}).`, '');
L.push('| Código | O que é | Para que serve | O que chamou atenção | Entendeu |', '| --- | --- | --- | --- | --- |');
for (const p of parts) { const r = p.cinco?.respostas || {}; L.push(`| ${p.pid} | ${esc(r['o-que-e'])} | ${esc(r['para-que'])} | ${esc(r.lembra)} | ${p.cinco?.entendeu ?? ''} |`); }
L.push('');

// A/B
const ab = parts.filter((p) => p.ab).map((p) => {
  const x = Math.round(p.ab.x_px / 2), y = Math.round(p.ab.y_px / 2), z = AB_ZONES[p.ab.variante], tol = 4;
  const dentro = (q) => x >= q.x - tol && x <= q.x + q.w + tol && y >= q.y - tol && y <= q.y + q.h + tol;
  const alvo = dentro(z.codigo) ? 'Entrar com código' : dentro(z.criar) ? 'Criar grupo' : 'outro lugar';
  return { ...p.ab, pid: p.pid, x, y, alvo, acertou: alvo === 'Entrar com código' };
});
const resumoAB = (v) => { const g = ab.filter((a) => a.variante === v); const f = g.map((a) => a.facilidade).filter(Number.isFinite); return { n: g.length, ok: g.filter((a) => a.acertou).length, fac: f.length ? (f.reduce((s, x) => s + x, 0) / f.length).toFixed(1) : '–' }; };
const A = resumoAB('A'), B = resumoAB('B');
L.push('## Teste A/B: "Entrar com código" como link (A) ou botão principal (B)', '');
L.push('| Versão | n | Tocaram em "Entrar com código" de primeira | Facilidade média (1–7) |', '| --- | --- | --- | --- |');
L.push(`| A · link | ${A.n} | ${A.ok} (${pct(A.ok, A.n)}) | ${A.fac} |`, `| B · botão | ${B.n} | ${B.ok} (${pct(B.ok, B.n)}) | ${B.fac} |`, '');
L.push('| Código | Versão | Toque (pt) | Onde caiu | Facilidade | Comentário |', '| --- | --- | --- | --- | --- | --- |');
for (const a of ab) L.push(`| ${a.pid} | ${a.variante} | ${a.x}, ${a.y} | ${a.alvo} | ${a.facilidade} | ${esc(a.comentario)} |`);
L.push('', 'Com 3 pessoas por versão não há significância estatística: o resultado é um sinal qualitativo.', '');

// Árvore
L.push('## Tree testing', '', '| Tarefa | Sucesso | Direto | Escolhas erradas mais comuns |', '| --- | --- | --- | --- |');
const detalheArvore = [];
for (const [t, [texto, ok]] of Object.entries(TAREFAS)) {
  let suc = 0, dir = 0, n = 0; const erros = {};
  for (const p of parts) {
    const ev = log.filter((e) => e.pid === p.pid && e.tarefa === t);
    if (!ev.length) continue;
    n++;
    const fim = [...ev].reverse().find((e) => e.acao !== 'abriu');
    const cam = fim?.acao === 'escolheu' ? fim.caminho : null;
    const acertou = !!cam && ok.includes(cam[cam.length - 1]);
    const direto = acertou && ev.filter((e) => e.acao === 'abriu').every((e) => e.caminho.every((x, i) => cam[i] === x));
    if (acertou) suc++; if (direto) dir++;
    if (!acertou) { const k = cam ? cam.join(' > ') : 'desistiu'; erros[k] = (erros[k] || 0) + 1; }
    detalheArvore.push(`| ${p.pid} | ${t} | ${cam ? esc(cam.join(' > ')) : 'desistiu'} | ${acertou ? 'sim' : 'não'} | ${direto ? 'sim' : 'não'} | ${ev.filter((e) => e.acao === 'abriu').length} |`);
  }
  const errosTxt = Object.entries(erros).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} (${v})`).join('; ') || '–';
  L.push(`| ${t}. ${texto} | ${suc}/${n} (${pct(suc, n)}) | ${dir}/${n} (${pct(dir, n)}) | ${errosTxt} |`);
}
L.push('', '"Direto" = chegou ao lugar certo sem abrir nenhum caminho errado antes. O tempo não é medido porque não há pessoa real.', '');
L.push('<details><summary>Caminho de cada participante</summary>', '', '| Código | Tarefa | Onde escolheu | Certo | Direto | Níveis abertos |', '| --- | --- | --- | --- | --- | --- |', ...detalheArvore, '', '</details>', '');

// Cartões
L.push('## Card sorting fechado', '', '| Cartão | Onde fica hoje | ' + CATS.join(' | ') + ' | Concordância com o app |', '| --- | --- | ' + CATS.map(() => '---').join(' | ') + ' | --- |');
for (const [c, hoje] of Object.entries(HOJE)) {
  const cont = Object.fromEntries(CATS.map((k) => [k, 0]));
  for (const p of parts) { const v = p.cartoes?.[c]; if (v in cont) cont[v]++; }
  const n = parts.filter((p) => p.cartoes?.[c]).length;
  const conc = hoje.reduce((s, k) => s + cont[k], 0);
  L.push(`| ${c} | ${hoje.join(' ou ')} | ${CATS.map((k) => cont[k]).join(' | ')} | ${conc}/${n} (${pct(conc, n)}) |`);
}
L.push('');

// Heurísticas
const achados = heur.flatMap((h) => (h.achados || []).map((a) => ({ ...a, avaliador: h.avaliador }))).sort((a, b) => b.severidade - a.severidade);
// Achados iguais de avaliadores diferentes viram um problema só. Situação vem da conferência feita no código.
const GRUPOS = [
  { ids: ['E1-01', 'E2-01', 'E3-01'], titulo: 'Endereço inexistente mostra a tela padrão do framework, em inglês', situacao: 'Corrigido no PR #112 (ainda fora deste build)' },
  { ids: ['E1-12', 'E2-13', 'E3-11'], titulo: 'Placar "GRUPOS ATIVOS 01 / 05" sem explicação; 4 dos 6 participantes leram como placar de jogo ou relógio', situacao: 'A corrigir' },
  { ids: ['E2-03', 'E3-03'], titulo: '"Remover" vermelho e de largura total chama mais atenção que "Marcar pago"', situacao: 'A corrigir' },
  { ids: ['E1-03', 'E3-04'], titulo: 'Quem abre o convite sem conta cai num Entrar genérico, sem menção ao grupo', situacao: 'A corrigir' },
  { ids: ['E1-04', 'E3-02'], titulo: 'Valor por jogador: digitar "15" vira R$ 0,15 e o app aceita sem aviso', situacao: 'Conferido: máscara de caixa intencional, o valor aparece enquanto digita. Fica o aviso de valor muito baixo.', sev: 2 },
  { ids: ['E1-05', 'E2-06'], titulo: '"Sortear times" ativo quando o sorteio não pode rodar', situacao: 'A corrigir' },
  { ids: ['E1-07', 'E3-07'], titulo: 'Notas de 1 a 5 sem legenda nem explicação de uso', situacao: 'A corrigir' },
  { ids: ['E1-06', 'E2-09'], titulo: 'Criar grupo sem voltar ou cancelar', situacao: 'A corrigir' },
  { ids: ['E1-09', 'E2-07', 'E3-16'], titulo: 'O jeito de voltar muda de tela para tela', situacao: 'A corrigir' },
  { ids: ['E1-10', 'E2-15', 'E3-13'], titulo: 'Configurações abre com "Atualizar dados" em destaque e textos soltos', situacao: 'A corrigir' },
  { ids: ['E1-11', 'E2-12', 'E3-10'], titulo: 'Vagas repetidas três vezes no topo do racha (5/10, 5 vagas abertas, 5 vagas)', situacao: 'A corrigir' },
  { ids: ['E1-08', 'E3-17'], titulo: 'Mensagem de falta de permissão manda "atualizar os dados"', situacao: 'A corrigir' },
];
const usados = new Set(GRUPOS.flatMap((g) => g.ids));
const porId = Object.fromEntries(achados.map((a) => [a.id, a]));
const unicos = [
  ...GRUPOS.map((g) => { const as = g.ids.map((i) => porId[i]).filter(Boolean); return { titulo: g.titulo, quem: as.map((a) => `${a.avaliador} (${a.severidade})`).join(', '), sev: g.sev ?? Math.max(...as.map((a) => a.severidade)), heur: [...new Set(as.map((a) => a.heuristica))].join('; '), sugestao: as[0]?.sugestao, situacao: g.situacao }; }),
  ...achados.filter((a) => !usados.has(a.id)).map((a) => ({ titulo: a.problema, quem: `${a.avaliador} (${a.severidade})`, sev: a.severidade, heur: a.heuristica, sugestao: a.sugestao, situacao: 'A corrigir' })),
].sort((a, b) => b.sev - a.sev || b.quem.length - a.quem.length);
L.push('## Avaliação heurística (3 avaliadores de IA independentes)', '');
L.push(`${achados.length} achados no total, que viram ${unicos.length} problemas únicos depois de juntar os repetidos. Por severidade final: ${[4, 3, 2, 1].map((s) => `${s} → ${unicos.filter((u) => u.sev === s).length}`).join(', ')}. Severidade final = a maior dada pelos avaliadores, salvo quando a conferência no código mudou.`, '');
L.push('| Sev. | Problema | Quem achou (sev. de cada um) | Heurística | Sugestão | Situação |', '| --- | --- | --- | --- | --- | --- |');
for (const u of unicos) L.push(`| ${u.sev} | ${esc(u.titulo)} | ${u.quem} | ${esc(u.heur)} | ${esc(u.sugestao)} | ${esc(u.situacao)} |`);
L.push('', '<details><summary>Todos os achados, um por avaliador</summary>', '', '| Id | Sev. | Tela | Heurística | Problema | Evidência |', '| --- | --- | --- | --- | --- | --- |');
for (const a of achados) L.push(`| ${a.id} | ${a.severidade} | ${esc(a.tela)} | ${esc(a.heuristica)} | ${esc(a.problema)} | ${esc(a.evidencia)} |`);
L.push('', '</details>');
L.push('', '### Pontos fortes citados', '', ...heur.flatMap((h) => (h.pontos_fortes || []).map((s) => `- ${h.avaliador}: ${s}`)), '');

// Falas
L.push('## Falas dos participantes simulados', '');
for (const p of parts) L.push(`- **${p.pid}**, no fim: "${esc(p.comentario_final)}"`);
L.push('');

writeFileSync(saida, L.join('\n'));
console.log(`Gravado ${saida}: ${parts.length} participantes, ${log.length} passos na árvore, ${achados.length} achados.`);
