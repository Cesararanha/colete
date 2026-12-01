# Changelog desde a 2ª AV (apresentada em 21/10/2026)

> Confira a coluna "Por quê" antes de entregar: ela resume a descrição de cada PR, e você sabe melhor o motivo real.

Fonte: PRs mergeados no GitHub depois da apresentação. PRs só de teste, CI e documentação interna estão agrupados no fim.

## O que mudou para quem usa

| Data | PR | O que mudou | Por quê |
|---|---|---|---|
| 22/10 | #87 | Fechou os 4 pontos que a revisão do PR #86 (correções heurísticas da 2ª AV) deixou | Terminar as correções da avaliação heurística feita para a 2ª AV |
| 28/10 | #88 | Criar e editar racha mostram e gravam o horário no fuso do racha, com aviso "Horário do racha: Brasília" quando o celular está em outro fuso | Um organizador com o celular em outro fuso via e gravava a hora errada |
| 28/10 | #89 | Grupos, Agenda e detalhe do racha se atualizam sozinhos a cada 30 s, com "Atualizado às HH:MM" e botão "Atualizar" | Quem estava com a tela aberta não via quem confirmou depois |
| 28/10 | #91 | Bloco "Pagamento" no racha: a quem pagar, quanto, e "Pagamento marcado pela organização" depois | O jogador confirmado não tinha na tela a quem pagar nem quanto |
| 07/11 | #96 | Devolução registrada quando um racha pago é cancelado, com painel para quem organiza | Sem isso, o dinheiro de um racha cancelado sumia do controle |
| 07/11 | #97 | Organizador adiciona e remove jogador do racha | Antes só o próprio jogador entrava ou saía; quem organiza não conseguia ajustar a lista |
| 19/11 | #99, #100 | Pix manual: valor, botão "Copiar código Pix", QR e aviso para conferir o recebedor no banco | Dar ao jogador um jeito de pagar direto no app, sem pedir a chave ao organizador |
| 19/11 | #103 | O formulário do primeiro acesso não joga mais o texto digitado no campo errado depois de um erro | Defeito: depois de corrigir a camisa, um foco atrasado voltava para ela e o apelido digitado ia para o campo errado |
| 30/11 | (novo) | Página 404 amigável, com "Ir para os grupos" e "Ver a agenda" | Link quebrado caía numa tela em inglês sem saída |
| 30/11 | #114 (rascunho) | Legenda no placar de Grupos; "Entrar com código" como botão principal no Grupos vazio; "Remover" discreto no racha; vagas sem repetição; aviso de convite em Entrar e Criar conta; legenda das notas; motivo do sorteio antes do toque | Problemas apontados pela avaliação simulada por IA (`avaliacao-ia/`), incluindo o vencedor do teste A/B. Prints em `prints/depois-*.png` |

## Base e documentação

| Data | PR | O que mudou | Por quê |
|---|---|---|---|
| 19/11 | #104 | `DESIGN.md` na raiz: tokens, tipografia, componentes, estados e acessibilidade num só lugar | Uma fonte única para o design system, exigida antes de qualquer mudança de interface |
| 19/11 | #108 | Expo SDK 58 | Manter o app na versão suportada |
| 25/11 | #111 | README com o estado entregue | Documentação do projeto |

Também entraram correções de testes e de CI (#93, #95, #98, #101, #102, #105) e o registro de operações no banco (#92, #94), sem efeito visível para quem usa.
