// Tree testing por linha de comando: mostra um nível do menu por vez, como na aba Árvore do kit,
// e grava cada passo em .expo/av3/ia/arvore-log.jsonl.
// Uso: node .expo/av3/arvore.mjs <participante> <tarefa> "<caminho>"           (abre e mostra o próximo nível)
//      node .expo/av3/arvore.mjs <participante> <tarefa> "<caminho>" --escolher (diz "Eu faria aqui")
//      node .expo/av3/arvore.mjs <participante> <tarefa> --desistir
// O caminho usa " > ", começando no primeiro nível: "Grupos > Racha de Quinta (seu grupo)". Vazio = Início.
import { appendFileSync, mkdirSync } from 'node:fs';

const RACHA = () => ({ label: 'Racha de qui, 3 dez', children: [
  { label: 'Vou jogar' }, { label: 'Adicionar jogador' }, { label: 'Confirmados e pagamentos' },
  { label: 'Times' }, { label: 'Lista de espera' }, { label: 'Pix do racha' },
  { label: 'Editar racha' }, { label: 'Cancelar racha' },
]});
const TREE = { label: 'Início', children: [
  { label: 'Grupos', children: [
    { label: 'Criar grupo' }, { label: 'Entrar com código' },
    { label: 'Racha de Quinta (seu grupo)', children: [
      { label: 'Próximos rachas', children: [RACHA()] },
      { label: 'Criar racha' }, { label: 'Membros' }, { label: 'Convidar' }, { label: 'Configurar' },
      { label: 'Minha nota' }, { label: 'Avaliar jogadores' }, { label: 'Sair do grupo' },
    ]},
  ]},
  { label: 'Agenda', children: [
    { label: 'Filtro: Todos' }, { label: 'Filtro: Vou jogar' }, { label: 'Filtro: Com vaga' },
    { label: 'Criar racha' }, RACHA(),
  ]},
  { label: 'Perfil (sua foto no topo)', children: [
    { label: 'Editar perfil' }, { label: 'Trocar senha' }, { label: 'Privacidade e conta' }, { label: 'Sair da conta' },
  ]},
]};

const [pid, tarefa, ...resto] = process.argv.slice(2);
const desistir = resto.includes('--desistir');
const escolher = resto.includes('--escolher');
const caminho = (resto.find((a) => !a.startsWith('--')) || '').split('>').map((x) => x.trim()).filter(Boolean);
if (!pid || !tarefa) { console.error('Uso: node .expo/av3/arvore.mjs <participante> <tarefa> "<caminho>" [--escolher|--desistir]'); process.exit(2); }

let no = TREE;
for (const nome of caminho) {
  const prox = (no.children || []).find((c) => c.label === nome);
  if (!prox) { console.log(`"${nome}" não existe aqui. Opções em "${no.label}": ${(no.children || []).map((c) => c.label).join(' | ')}`); process.exit(1); }
  no = prox;
}
mkdirSync('.expo/av3/ia', { recursive: true });
appendFileSync('.expo/av3/ia/arvore-log.jsonl', JSON.stringify({ pid, tarefa, caminho, acao: desistir ? 'desistiu' : escolher ? 'escolheu' : 'abriu', em: new Date().toISOString() }) + '\n');
if (desistir) { console.log('Registrado: desistiu da tarefa.'); process.exit(0); }
if (escolher) { console.log(`Registrado: "Eu faria aqui" em ${caminho.join(' > ') || 'Início'}.`); process.exit(0); }
if (!no.children) { console.log(`"${no.label}" não abre mais nada. Use --escolher se é aqui, ou volte e abra outro.`); process.exit(0); }
console.log(`Você está em: ${['Início', ...caminho].join(' > ')}\nOpções:\n${no.children.map((c) => '  ' + c.label + (c.children ? '  ›' : '')).join('\n')}`);
