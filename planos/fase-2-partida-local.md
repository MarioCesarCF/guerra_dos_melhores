# fase-2-partida-local — Partida local no mesmo celular

**Estado:** `implementado` · 2026-12-21

## Pedido

Interface da partida 1x1 no mesmo celular (PWA, retrato): mesa com 3 locais, mão, arrastar/tocar para
jogar, confirmar turno, tela de privacidade na troca de jogador, animação da revelação, detalhe da
carta e fim de partida. Pronto quando vocês jogam uma partida inteira sem travar, com o resultado
certo, e o app abre e joga com o celular sem internet (PLANO.md §7, Fase 2).

## Classificação

Natureza: feature · Toca: UI nova (`src/ui/`), `App.tsx`, motor (instantâneos), PWA/cache, script de
imagens · Dado externo: nenhum · Nível: completo

## Contexto lido

- `PLANO.md` §3, §7, §8 — contrato do motor, critério de pronto da fase, riscos de arrastar no celular
- `docs/regras.md` (estrutura, desempate) — fluxo de turno, 12 cartas, tokens fora do deck
- `src/motor/resolucao.ts` — `criarPartida`, `motivoInvalido`, `aplicar`, `executar` (fila de passos);
  o motor só devolve o estado final do turno
- `src/motor/tipos.ts` — `Estado`, `Acao`, `Escolha`, `Evento`
- `src/motor/habilidades/personagens.ts` (Sabo) — escolha `descartar`, 0 a 2 cartas, só da mão do dono
- `vite.config.ts` — Workbox já precacheia `png/webp`; base `/guerra_dos_melhores/`
- `assets/originais/artes-id` — 118 PNGs (15 MB), inclui 4 versos
- **Referência:** não há UI anterior. O padrão a seguir é o contrato do motor: a UI só chama `aplicar`
  e lê o `Estado`; nenhuma regra é reimplementada na UI.

## Decisões

| # | Pergunta | Decisão |
|---|---|---|
| Q1 | Animação da revelação | O motor devolve também um instantâneo do estado após cada passo; a UI anima sobre eles |
| Q2 | Artes nesta fase | Conversor mínimo com `sharp` (PNG → WebP, resolução de origem) agora; giro de locais e versão grande ficam na Fase 4 |
| Q3 | Decks | Sorteio de 12 entre os 74 personagens, com "Sortear de novo" por jogador. Decks fixos de teste (lista a ser enviada) entram depois como arquivo de dados + seletor "Aleatório / Deck X" |
| Q4 | Verso | Cada jogador escolhe um dos 3 versos na tela inicial 🆕 |
| Q5 | Retomar partida | Estado gravado no `localStorage` a cada ação; "Continuar partida" no menu 🆕 |
| Q6 | Depuração | Painel com o log de eventos, escondido no menu da partida 🆕 |
| Q7 | Testes de UI | Só lógica pura da UI no Vitest (sem jsdom); visual por roteiro manual |
| D1 | Detalhe da carta | Entra agora na versão enxuta: carta ampliada com nome, custo, Poder atual, habilidade e frase, na mão e no campo. Arte em alta e lista do descarte ficam para a Fase 4 / depois |
| D2 | Sabo e Vegapunk | A revelação pausa e a tela de privacidade aparece **sempre** ("Passe o celular para X"), mesmo que o dono da escolha já esteja com o celular: o outro jogador pode estar assistindo a revelação. Só depois do toque de X aparecem as opções (0 a 2 cartas no Sabo, ou os alvos) |

**Premissas:**
- Fluxo: J1 joga e confirma → tela de privacidade → J2 joga e confirma → revelação animada (com
  "Pular") → próximo turno com nova tela de privacidade.
- Nomes opcionais na tela inicial (padrão "Jogador 1/2"); apelidos reais só na Fase 3.
- Mesa em retrato: 3 locais em colunas, oponente em cima, jogador da vez embaixo, mão na base.
- Jogar: arrastar da mão ao local (Pointer Events, `touch-action: none` só na mão) ou tocar na carta e
  depois no local. A validação é `motivoInvalido`; a UI mostra o motivo.
- "Desfazer" (ação `desfazer`) antes de confirmar; "Desistir" no menu, com confirmação.
- Koby: tocar nele em campo abre a escolha do local de destino.
- Smoker: cartas ocultas aparecem viradas para o oponente até o fim.
- Fim de partida: Poder por local, vencedor, motivo (inclui desistência), "Revanche" e "Menu".
- Sem roteador: estado simples `menu → preparo → partida → fim`.
- Descarte aparece só como contador.

**Pendências:** lista dos decks fixos — quem responde: você — bloqueia só o seletor de decks fixos
(não bloqueia a fase).

## Execução

1. [x] `src/motor/resolucao.ts` — nova `aplicarComQuadros(estado, acao)` que devolve `{estado, quadros}`,
   um instantâneo após cada passo executado em `executar`; `aplicar` continua igual. Exportar em `index.ts`.
2. [x] `tests/motor/quadros.test.ts` — o último quadro é igual ao resultado de `aplicar`; mesma seed e
   ações geram os mesmos quadros; passo pausado por escolha devolve o quadro até a pausa.
3. [x] `scripts/imagens.ts` — `sharp`: `assets/originais/artes-id` → `public/img/*.webp` (qualidade ~80,
   sem redimensionar). Script `npm run imagens` e `predev`/`prebuild`/`pretest` encadeados; `sharp`
   em devDependencies.
4. [x] `src/dados/decks.ts` — `sortearDeck(seed)` (12 entre os `personagem`, sem repetir) e lista vazia
   `DECKS_FIXOS` com a forma `{nome, cartas}`; valida tamanho e tokens ao carregar.
5. [~] divergiu: inclui `antes` (estado anterior) na sessão e `retomar` recarrega pela privacidade — `src/ui/sessao.ts` — lógica pura da partida local: telas (`menu|preparo|partida|fim`), jogador
   da vez, quando mostrar a privacidade (inclui escolha pausada do outro jogador), fila de quadros da
   revelação. Sem React.
6. [~] divergiu: ao recarregar no meio do planejamento ou da escolha, volta pela tela de privacidade (não se sabe quem está com o celular) — `src/ui/persistencia.ts` — salvar, ler e apagar a sessão no `localStorage`; descarta dado de
   versão incompatível.
7. [x] `tests/ui/sessao.test.ts` — troca de jogador, privacidade, escolha do Sabo para o dono certo
   (a privacidade aparece sempre, com ou sem troca de celular), retomada da persistência, desistência.
8. [x] `src/ui/Carta.tsx` — carta na mesa/mão: arte, custo (azul), Poder (vermelho), nome; verso para
   oculta e para a mão do oponente.
9. [x] `src/ui/DetalheCarta.tsx` — carta ampliada com Poder atual calculado pelo motor, habilidade e
   frase; abre por toque longo ou ícone "i".
10. [x] `src/ui/Mesa.tsx` — 3 locais em colunas (4 espaços por lado), faixa do local, totais por
    local, placa de prioridade, energia e contador de deck/descarte.
11. [x] `src/ui/Mao.tsx` — mão com arrastar (limiar contra rolagem) e toque-para-selecionar; destaca
    locais válidos via `motivoInvalido`.
12. [x] `src/ui/Privacidade.tsx` — tela "Passe o celular para X", sem mostrar nada da partida.
13. [x] `src/ui/Escolha.tsx` — seleção de cartas/alvos para `aguardando` (Sabo, Vegapunk), com `min`/`max`.
14. [x] `src/ui/Revelacao.tsx` — anima os quadros em sequência (virar, Poder mudando, destruída,
    movida) com "Pular"; ao final mostra o estado real.
15. [x] `src/ui/Partida.tsx` — costura planejamento, confirmar, desfazer, Koby, desistir (com
    confirmação) e as telas acima, chamando só `aplicarComQuadros`.
16. [x] `src/ui/Depuracao.tsx` — painel com o `log` legível, aberto pelo menu da partida.
17. [x] `src/ui/Menu.tsx` — nomes, verso, "Sortear de novo" por jogador, seletor de deck (só
    "Aleatório" por ora), "Nova partida" e "Continuar partida".
18. [x] `src/ui/Fim.tsx` — resultado final, Poder por local, "Revanche" e "Menu".
19. [x] `src/App.tsx` — troca o "Em construção" pela sessão; remove a contagem de cartas.
20. [x] `src/index.css` — estilos mobile-first retrato (variáveis, safe-area, mesa, carta, animações).
21. [~] divergiu: o Workbox já precacheava `webp`; nada a mudar no `vite.config.ts`, só conferido (131 entradas, ~2,2 MB) — `vite.config.ts` — precache de `public/img/*.webp` e `navigateFallback`; conferir que o total
    cabe no Workbox sem estourar o limite por arquivo.
22. [x] `PLANO.md` — marcar a Fase 2 como entregue e registrar o que foi antecipado da Fase 4.

## Verificação

- Comandos: `npm run lint` · `npm test` · `npm run build`
- Roteiro manual (celular 375px, depois desktop): 1. `npm run dev`, abrir pelo celular na rede local
  e jogar uma partida inteira (6 turnos) a dois, conferindo a placa de prioridade e o fim.
  2. Jogar por arrastar e por toque; tentar jogada inválida (energia, local cheio) e ver o motivo.
  3. Revelar o Sabo (inclusive com o dono já segurando o celular): aparece a privacidade, e só depois
  o dono descarta 0, 1 ou 2 cartas.
  4. Recarregar no meio do turno 3: "Continuar partida" volta ao mesmo ponto.
  5. `npm run build && npm run preview`, abrir uma vez, ligar o modo avião, reabrir e jogar com as artes.
  6. Desistir e conferir o vencedor e o motivo. 7. Abrir o detalhe de uma carta na mão e no campo.

## Revisão

- Conferir que a UI não reimplementa regra: tudo vem de `aplicar`, `motivoInvalido`, `custo`, `poder`.
- Conferir que a tela de privacidade nunca deixa a mão do outro visível entre as trocas.
- Conferir que, durante a revelação, nenhuma mão fica visível: a mão só aparece depois da privacidade.
- Conferir `aplicarComQuadros` contra `aplicar`: mesmo estado final com a mesma seed.
- Conferir que `public/img` está no `.gitignore` ou no repositório, conforme a decisão sobre o peso
  das artes (o conversor as gera a partir de `assets/originais`).
