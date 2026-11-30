# Mapa do site e fluxo da tarefa principal

Tirado das rotas reais em `app/` (Expo Router), no commit 854b0c7 mais a 404 (8a1fd91).

## Mapa do site

```mermaid
flowchart TD
  subgraph Publico[Sem login]
    E[Entrar] --- C[Criar conta]
    E --- S[Esqueci a senha]
    C --> V[Verificar código do e-mail]
    S --> V
    NF[Página não encontrada]
  end
  E --> G
  V --> G
  subgraph Abas[Barra de baixo]
    G[Grupos]
    A[Agenda]
  end
  G --> CG[Criar grupo]
  G --> J[Entrar com código ou link]
  G --> GD[Detalhe do grupo]
  GD --> M[Membros e papéis]
  GD --> CV[Convidar: código, link e QR]
  GD --> CF[Configurar grupo]
  CF --> IC[Ícone e cor do grupo]
  GD --> N[Notas: minha nota e avaliar jogadores]
  GD --> CR[Criar racha]
  A --> CR
  A --> RD[Detalhe do racha]
  GD --> RD
  RD --> ER[Editar racha]
  RD --> P[Presença, espera, pagamento, Pix, times]
  AV((Avatar no topo)) --> PF[Perfil]
  PF --> TS[Trocar senha]
  PF --> PR[Privacidade e conta: baixar dados, apagar conta]
```

## Fluxo da tarefa principal: entrar no racha e pagar

```mermaid
flowchart TD
  L[Recebe o link ou código do grupo] --> T{Tem conta?}
  T -- Não --> CC[Criar conta] --> VC[Digitar o código do e-mail] --> PP[Completar perfil]
  T -- Sim --> EN[Entrar]
  PP --> PE[Pedido para entrar no grupo]
  EN --> PE
  PE --> AP{Dono ou organizador aprova?}
  AP -- Não --> FIM1[Fica fora do grupo]
  AP -- Sim --> AG[Agenda mostra os rachas do grupo]
  AG --> RA[Abre o racha]
  RA --> VG{Tem vaga?}
  VG -- Sim --> CO[Toca em Vou jogar: confirmado]
  VG -- Não --> LE[Entra na lista de espera]
  LE -- Alguém desiste --> CO
  CO --> PX{O racha tem Pix cadastrado?}
  PX -- Sim --> CP[Copia o código Pix e paga]
  PX -- Não --> PO[Paga ao organizador por fora]
  CP --> MP[Organizador marca como pago]
  PO --> MP
  MP --> OK[Aparece: Pagamento marcado pela organização]
```
