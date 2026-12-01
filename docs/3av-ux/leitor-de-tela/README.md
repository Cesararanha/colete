# Leitor de tela: a tarefa do roteiro só pelo teclado (30/11/2026)

**Isto não é o teste com VoiceOver.** É a inspeção da árvore de acessibilidade, que é o que o
VoiceOver lê. Um script (`../avaliacao-ia/scripts/leitor.mjs`) fez a tarefa do
`roteiro-voiceover.md` só com Tab e Enter, no app local (Brave, 390 × 844, build com os PRs #112,
#113 e #114), e registrou em cada parada o papel e o nome que o navegador entrega ao leitor de
tela, mais o texto das regiões ao vivo (`role="alert"`, `role="status"`, `aria-live`). O teste
com VoiceOver no iPhone, com a Cortina de Tela, continua por fazer.

Conta: Igor, jogador do grupo, ainda fora do racha de quinta. Depois do teste a presença foi
desfeita e o racha voltou a 5 de 10.

## Resultado

A tarefa foi concluída do começo ao fim sem mouse e sem olhar a tela: 23 toques em Tab no caminho
certo, mais 2 para voltar ao Entrar depois de corrigir a senha. Todo controle tem papel e nome em português, cada tela tem um
título de nível 1 e o título da aba muda junto. O erro de login e a confirmação de presença são
anunciados sozinhos, sem a pessoa procurar.

| # | Passo | Tabs | O que o leitor recebe |
|---|---|---|---|
| 1 | Campo de e-mail | 1 | `textbox "E-mail"` |
| 2 | Campo de senha e "Mostrar senha" | 2 | `textbox "Senha"`, depois `button "Mostrar senha"` |
| 3a | Entrar com senha errada | 1 | Anúncio (alert): "E-mail ou senha incorretos." O foco fica no botão Entrar |
| 3b | Entrar com a senha certa | 2 | Título "Grupos" (nível 1); título da aba "Grupos · Colete" |
| 4 | Aba Agenda | 7 | `link "Agenda"`; título "Agenda" (nível 1) |
| 5 | Achar o racha de quinta | 7 | `link "Ver racha: Arena Ponta Verde, quinta-feira, 3 de dezembro, 20:00–21:30, Grupo Racha de Quinta, 5 de 10 vagas confirmadas"` |
| 6 | Abrir o racha | 0 | Título "Qui, 3 dez" (nível 1); título da aba "Qui, 3 dez · Colete" |
| 7 | Vou jogar | 5 | `button "Vou jogar"`; anúncio (status): "Presença confirmada. Você está entre os confirmados." |
| 8 | Conferir | 0 | `img "6 de 10 vagas confirmadas"`, texto "Você vai", botão "Desistir" no lugar de "Vou jogar" |

Registro completo, parada por parada, em `registro.json`.

## Problemas achados

| Sev. | Problema | Onde | Sugestão |
|---|---|---|---|
| 2 | Ao trocar de tela, o foco não vai para lugar nenhum. O leitor pode não anunciar a tela nova e o próximo Tab recomeça do topo | Entrar → Grupos, Agenda → racha | Levar o foco ao título de nível 1 da tela nova |
| 2 | Depois de "Vou jogar", o botão vira "Desistir" e o foco se perde. O anúncio sai, mas quem usa leitor perde o lugar na tela | Detalhe do racha | Manter o foco no botão que substitui o anterior |
| 2 | Dois botões diferentes se chamam "Vou jogar": o filtro da Agenda e a confirmação do racha | Agenda e racha | Renomear o filtro, por exemplo "Só os meus" (já apontado na avaliação heurística, E2-04) |
| 1 | "Carregando com segurança…" é anunciado duas vezes logo depois do login | Grupos | Anunciar o carregamento uma vez só |

## O que este método não cobre

- O VoiceOver no iPhone navega com gestos e para também em textos, não só em controles. A ordem de
  leitura completa e a pronúncia só aparecem no teste de verdade.
- Comportamentos próprios do Safari no iOS (rotor, teclado virtual, foco depois de navegar).
- Tempo de uma pessoa que não enxerga a tela.
