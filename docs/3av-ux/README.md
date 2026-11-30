# 3ª AV de UX: evidências

Registro da entrega da 3ª AV de UX (02/12/2026). Fica fora da `main`, como o `docs/24`.
Tudo aqui saiu do app rodando de verdade: stack local do Supabase, build web exportado e servido
pelo `npm run serve:web`, telas em 390 × 844. As pessoas que aparecem nos prints são fictícias
(dados sintéticos criados só para isso).

## O que tem aqui

| Arquivo | Requisito da 3ª AV |
|---|---|
| `prints/` | Telas reais usadas nos testes e no portfólio |
| `prints/ab-A.png`, `prints/ab-B.png` | As duas versões do teste A/B |
| `prints/404-antes.png`, `prints/404-depois.png` | Microinterações: página 404 amigável (PR #112) |
| `daltonismo/` | Simulação de protanopia, deuteranopia, tritanopia e acromatopsia (emulador de visão do Chromium) |
| `lighthouse/antes/` | Relatório automático **antes** das correções (Lighthouse 12.6.0, celular) |
| `mapa-e-fluxo.md` | Mapa do site e fluxograma da tarefa principal |
| `changelog.md` | O que mudou desde a 2ª AV e por quê |
| `roteiro-voiceover.md` | Roteiro do teste com leitor de tela |

Os testes com pessoas (5 segundos, A/B, árvore, card sorting e heurísticas) são aplicados e
gravados pelo kit publicado em https://claude.ai/artifact/9r8cJBw87ShE8mKGqUFXwB. Os resultados
entram aqui quando os testes forem feitos.

## Lighthouse antes (30/11/2026, `main` 854b0c7)

| Tela | Acessibilidade | Boas práticas | Desempenho |
|---|---|---|---|
| Entrar | 100 | 100 | 100 |
| Criar conta | 100 | 100 | 100 |
| 404 (tela padrão do Expo, em inglês) | 100 | 93 | 100 |
| Grupos | 100 | 100 | 100 |
| Agenda | 100 | 100 | 100 |
| Detalhe do racha | 100 | 96 | 91 |
| Detalhe do grupo | 100 | 96 | 98 |
| Criar racha | 100 | 100 | 100 |
| Perfil | 100 | 100 | 100 |

Desempenho medido sem limitação de rede (`--throttling-method=provided`), num servidor local:
serve para comparar antes e depois, não como número de produção.

### Achados e o que foi feito

1. **Rótulo no nome (WCAG 2.5.3), em Grupos, Agenda, Detalhe do grupo e Perfil.** O texto visível
   não está dentro do nome acessível. O Lighthouse marca a auditoria como experimental e ela
   não entra na nota. **Justificado, não corrigido:**
   - Avatar com iniciais ("RL" → "Abrir perfil de Rafael Lima") e prévia de membros ("RL BC DS
     +4" → "Ver os 8 membros"): as iniciais são decorativas e já estão escondidas do leitor de
     tela (`aria-hidden` em `Avatar.tsx`). A ferramenta conta o texto visível mesmo assim.
   - Cartões de racha e de grupo: o nome falado expande as abreviações ("QUI 03 DEZ" vira
     "quinta-feira, 3 de dezembro") e contém o nome do local e do grupo que aparecem na tela.
     Quem usa controle por voz chama o cartão pelo local ("Arena Ponta Verde").
2. **Erro no console (React #418, hidratação), em Detalhe do racha, Detalhe do grupo e 404.**
   As rotas dinâmicas são servidas pelo `index.html`, cujo HTML estático não é o da tela.
   Não afeta quem usa e já existia. Fica registrado para depois.
3. **Mapas de origem ausentes:** o build de produção não publica source maps, de propósito.

## Daltonismo

Nas quatro simulações, nenhuma informação depende só da cor: vagas ("5 vagas abertas"),
ocupação ("5/10"), aba ativa (traço acima e texto) e filtro escolhido (fundo claro) continuam
legíveis em escala de cinza (`daltonismo/*-achromatopsia.png`).
