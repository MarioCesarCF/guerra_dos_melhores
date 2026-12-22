# fase-3-online — Partida online por código de sala

**Estado:** `verificado` · 2026-12-22 (dois celulares, pela família)

## Pedido

Partida 1x1 com cada jogador no seu celular: entrar com apelido, criar sala com código de 6
caracteres, entrar pelo código, turnos simultâneos, escolhas remotas, desistência, reconexão e
limpeza. Pronto quando dois celulares em redes diferentes (um no 4G) jogam até o fim, bloquear a tela
no meio e voltar continua a partida, a sala some quando os dois saem, e as Rules barram um terceiro
aparelho.

## Classificação

Natureza: feature · Toca: `src/online/` (novo), telas da partida e menu, Firebase (Realtime Database,
login anônimo, Security Rules), CI · Dado externo: projeto Firebase (criado por você) · Nível: completo

## Contexto lido

- `PLANO.md` §1, §5, §7, §8 — modelo de dados previsto, critério de pronto, riscos
- `docs/briefing.md` "Partida online" — código sem 0/O/1/I/L, só os dois acessam a sala, limpeza de 24 h
- `docs/regras.md` — turnos simultâneos, desistência conta como derrota
- `src/motor/resolucao.ts` — `aplicarComQuadros`; as jogadas ficam separadas por lado e só o segundo
  `confirmar` dispara a revelação, então a ordem de chegada das jogadas não muda o resultado
- `src/motor/tipos.ts` — o `Estado` tem listas vazias e `null`, que o Realtime Database apaga ao gravar
- `src/ui/Partida.tsx` — o planejamento está misturado ao fluxo do modo local
- `src/ui/Fim.tsx` — mostra a mesa sempre do ponto de vista do jogador 1
- **Referência:** `src/ui/sessao.ts` + `tests/ui/sessao.test.ts` — lógica pura e testada, sem React

## Decisões

| # | Pergunta | Decisão |
|---|---|---|
| Q1 | Quem calcula o turno | Os dois celulares, a partir de seed + decks + lista de ações. O Firebase não guarda o `Estado`. Muda o previsto no briefing (só o anfitrião) |
| Q2 | Oponente some | Aviso "oponente desconectado"; após 5 min fora, quem ficou pode encerrar **sem resultado**. Sem limite de tempo por turno |
| Q3 | Identidade | Apelido livre, digitado uma vez e salvo no aparelho. A lista da família fica para a Fase 6 |
| Q4 | Extras | Revanche na mesma sala e botão de compartilhar convite (link com o código) |

### Dados no Firebase

```
indice/{codigo}            criadaEm, versaoMotor
salas/{codigo}
  criadaEm, versaoMotor
  jogadores/{0|1}          { uid, apelido, verso }        0 = quem criou
  presenca/{0|1}           { online, em }
  saiu/{0|1}               true
  partidas/{n}
    seed                   gravada pelo jogador 0
    decks/{0|1}            JSON em texto
    acoes/{passo}/{0|1}    JSON em texto: jogadas do turno ou resposta da escolha
    desistencia/{0|1}      true
    encerrada              { por, motivo: ausencia|versao }
```

- **Ações em texto (JSON):** confirmar sem jogar nada é uma lista vazia, que o banco apagaria.
- **Passo:** número sequencial. Turno espera ação dos dois lados; escolha, só do dono dela. Cada ação
  é gravada uma única vez, ao confirmar; antes disso as jogadas ficam só no aparelho.
- **`indice` separado:** quem pode ler `salas` leria todas as partidas. A limpeza lista só códigos com
  mais de 24 h, por consulta limitada nas Rules (hora cheia de 24 h atrás: o banco só aceita igualdade).
  Guarda também a versão do motor, para avisar antes de ocupar a vaga.
- **Revanche:** gravar o próprio deck em `partidas/{n+1}` é o aceite; começa com os dois decks e a seed.

**Premissas:**
- O modo local continua igual e sem internet; o Firebase fica fora do pacote inicial (o PWA o guarda em
  segundo plano, junto com as artes).
- Decks sorteados como no modo local, com "Sortear de novo", até a Fase 5. Na revanche, novo sorteio.
- Sem tela de privacidade no online. Cada um vê a revelação no seu ritmo, com "Pular".
- Durante a espera, a tela mostra "aguardando X" e se ele já confirmou; na escolha remota, "X está
  escolhendo". Confirmar é definitivo.
- Ao voltar de queda ou recarga, o app refaz as ações e mostra o estado atual, sem repetir animação.
  As jogadas ainda não confirmadas também são restauradas.
- Se um turno termina a partida ao mesmo tempo que chega uma desistência ou um encerramento, vale o
  resultado do jogo. Se os dois desistirem ao mesmo tempo, encerra sem resultado.
- A sala é apagada quando o segundo jogador sai. Se alguém nunca voltar, a limpeza de 24 h apaga.
- Versão diferente do motor ou das cartas: ao entrar, pede para atualizar; se mudou no meio da partida,
  oferece encerrar sem resultado.
- Um aparelho participa de uma sala por vez.
- Não é à prova de trapaça: quem inspecionar os dados consegue ver as mãos (aceito no briefing).
- A configuração web do Firebase não é segredo e vai para o repositório; quem protege são as Rules.
- Banco na região `us-central1`.

**Pendências:** jogar com dois celulares de verdade (roteiro 2, 3 e 6) — quem responde: você — bloqueia
marcar a fase como verificada. Projeto Firebase criado e Rules publicadas em 2026-12-22.

## Execução

**Etapa A — lógica pura**

1. [x] `docs/firebase.md` — passo a passo: criar projeto Spark, Realtime Database, login anônimo,
   domínio autorizado do GitHub Pages, restrição da chave por domínio, publicar as Rules.
2. [~] divergiu: o cálculo ficou em `scripts/versao-motor.ts`, com o tipo em `src/globais.d.ts` — `vite.config.ts` — define a versão do motor: hash de `src/motor/**` e `cartas.json`, para que
   mudança só de tela não separe os jogadores; separa os testes de Rules do `npm test`.
3. [x] `src/online/codigo.ts` — gera, normaliza e valida o código; lê e monta o link `?sala=`.
4. [x] `src/online/tipos.ts` — forma da sala no banco e conversão das ações de/para texto.
5. [x] `src/online/replay.ts` — sala + partida → estado atual, passo esperado, quem falta e quadros da
   última ação, reaproveitando os passos já calculados. Aplica sempre lado 0 e depois lado 1. Ação inválida vira erro tratável, não tela branca.
6. [x] `src/online/sessao.ts` — fases do online (lobby, planejando, aguardando, revelando, escolhendo,
   fim, encerrada) e as regras de concorrência das premissas.
7. [x] `tests/online/replay.test.ts` — partidas simuladas por seed: os dois lados chegam ao mesmo
   `Estado` com as ações chegando em ordens diferentes; turno vazio; escolhas de Sabo e Vegapunk;
   retomada em cada passo.
8. [x] `tests/online/sessao.test.ts` (com o banco simulado em `tests/online/banco.ts`) — código e link, desistência durante a espera, desistência no
   mesmo passo do fim, encerramento, versão diferente, revanche.

**Etapa B — Firebase**

9. [x] `src/online/firebase.ts` — dependência `firebase`, configuração do projeto, login anônimo e
   carregamento sob demanda; opção de apontar para o emulador.
10. [x] `src/online/salas.ts` — criar (código em uso → tenta outro), entrar (não existe, cheia, versão
    diferente), observar, gravar ação, desistir, encerrar, revanche, sair e limpar as de mais de 24 h.
11. [x] `src/online/presenca.ts` — online/offline com hora do servidor; regrava "online" se a queda da
    conexão antiga for registrada depois da volta.
12. [x] `database.rules.json` — só os dois uids leem a sala; cada lado grava só o que é seu; ação, deck
    e seed não podem ser regravados; vaga só se estiver vazia; sem ação nova depois de
    desistência ou encerramento; encerrar por ausência só após 5 min;
    apagar só por participante ou após 24 h; limite de tamanho nos textos.
13. [x] `firebase.json` — emulador e caminho das Rules.
14. [x] `tests/regras/regras.test.ts` — terceiro aparelho não lê, não grava e não lista salas; um lado
    não grava pelo outro; ação não é regravada; limpeza só das antigas.
15. [~] divergiu: `firebase-tools` roda por `npx` com versão fixa, para não pesar no `npm ci`; os testes
    das regras têm `vitest.regras.config.ts` próprio — `package.json` — `firebase`, `@firebase/rules-unit-testing`;
    script `test:regras`.
16. [x] `.github/workflows/deploy.yml` — Java e `npm run test:regras` antes de publicar.

**Etapa C — telas**

17. [x] `src/ui/Planejamento.tsx` — extrai de `Partida.tsx` a mesa, a mão, o Koby, o detalhe e o menu,
    sem mudar o modo local.
18. [x] `src/ui/Partida.tsx` — passa a usar o `Planejamento`; continua dono do fluxo local.
19. [x] `src/ui/Fim.tsx` — recebe o lado de quem vê e o estado da revanche; mostra "encerrada sem
    resultado".
20. [x] `src/online/armazenamento.ts` — apelido, verso, sala atual e jogadas não confirmadas.
21. [x] `src/ui/online/Entrada.tsx` (com `src/ui/ConfigJogador.tsx`, extraído do menu) — apelido, verso, deck, "Criar sala" e "Entrar com código".
22. [x] `src/ui/online/Lobby.tsx` — código grande, "Compartilhar" (menu do celular; sem suporte, copia
    o link) e espera do oponente.
23. [x] `src/ui/online/PartidaOnline.tsx` (com `useSala.ts` e a raiz `Online.tsx`) — liga a sessão online às telas de planejamento, revelação,
    escolha e fim; avisos de espera, conexão perdida e oponente desconectado.
24. [x] `src/ui/Menu.tsx` — "Jogar online" e "Mesmo celular"; "Voltar para a sala" se houver uma.
25. [x] `src/App.tsx` — abre o online sob demanda e trata o link `?sala=`.
26. [x] `src/index.css` — lobby, avisos e indicador de conexão.
27. [x] `PLANO.md` — marcar a Fase 3 como entregue e registrar divergências.

## Verificação

- Comandos: `npm run lint` · `npm test` · `npm run build` · `npm run test:regras` (precisa de Java 25
  ou mais novo, que não está instalado neste computador; sem ele, roda só no CI)
- Desenvolver sem tocar no projeto real: `npm run emulador` (Java 25+) e, em outro terminal,
  `npm run dev:emulador`. Dois jogadores no mesmo navegador: `a.localhost:5173` e `b.localhost:5173`.
- Feito em 2026-12-22, no navegador com emulador: itens 1, 4, 5 (Sabo), 6, 7 e 8; no projeto real, criar e
  cancelar sala. Faltam 2, 3 e 9, em celulares.
- Roteiro manual:
  1. Desktop: janela normal + anônima, partida inteira, conferindo o mesmo placar nas duas.
  2. Dois celulares, um no Wi-Fi e outro no 4G: criar, compartilhar, entrar e jogar até o fim.
  3. Bloquear a tela por 2 min no planejamento, na espera e na escolha; ao voltar, continua.
  4. Fechar o app com jogadas não confirmadas e reabrir: elas continuam lá.
  5. Sabo e Vegapunk: só o dono escolhe; o outro vê a espera.
  6. Desistir com o oponente pensando; fechar um app por 5 min e encerrar pelo outro.
  7. Terceiro aparelho com o mesmo código: "sala cheia".
  8. Revanche; depois os dois saem e a sala some no console do Firebase.
  9. Modo avião: a partida no mesmo celular continua funcionando.

## Revisão

- Conferir que nenhuma regra do jogo foi para `src/online/`: tudo passa por `aplicarComQuadros`.
- Conferir que a mão do oponente e as jogadas dele antes da revelação nunca aparecem na tela.
- Conferir que o motor não usa hora, `Math.random` nem nada do aparelho: quebraria a igualdade.
- Conferir as Rules publicadas no console contra `database.rules.json`.
- Conferir que o Firebase não entra no pacote inicial do app.
- Conferir que um deploy no meio da partida não recarrega o app sozinho (`autoUpdate` do PWA).
- iPhone: o link do convite pode abrir no Safari, e não no app instalado, com outro login anônimo.
  Conferir que digitar o código no app instalado também funciona.
