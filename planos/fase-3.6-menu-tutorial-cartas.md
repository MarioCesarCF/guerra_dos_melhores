# fase-3.6-menu-tutorial-cartas — Menu, tutorial e cartas

**Estado:** `implementado` · 2026-12-26 (as três etapas prontas; falta testar nos celulares e sem internet)

## Pedido

Tela inicial estilizada, tutorial em que a pessoa joga de verdade e um catálogo com a descrição de todas
as cartas e locais. Pronto quando, da tela inicial, se chega em um toque a jogar online, jogar no mesmo
celular, tutorial e cartas; quem nunca jogou termina o tutorial sabendo jogar um turno sem ajuda; as 107
cartas aparecem com arte e texto; e tudo funciona sem internet.

## Classificação

Natureza: feature · Toca: menu, telas da partida, detalhe da carta, scripts de dados, CSS · Dado externo:
nenhum · Nível: leve (não toca motor, banco nem Rules)

## Contexto lido

- `PLANO.md` §7 — escopo e critério de pronto da fase
- `src/App.tsx` — sem roteador: a tela é decidida por estado simples
- `src/ui/Menu.tsx` — mistura a tela inicial com a configuração do "mesmo celular"
- `src/ui/Planejamento.tsx` — já mostra como aviso o motivo de qualquer `Error` lançado em `onAcao` e
  `onConfirmar`: o tutorial barra a jogada fora do roteiro por aí
- `src/motor/resolucao.ts` (`criarPartida`) — já aceita `locais` e `semEmbaralhar`: dá para montar a partida
  do tutorial sem mexer no motor
- `src/ui/persistencia.ts` — há uma única partida salva; o tutorial não pode gravar por cima dela
- `src/ui/DetalheCarta.tsx` — exige o `Estado` de uma partida; o catálogo precisa do mesmo conteúdo sem ela
- `docs/regras.md` §"Como ler cada carta" — duas tabelas (por carta e por combinação) e uma linha solta no
  fim (Kuma e Arlong)
- **Referência:** `src/ui/sessao.ts` (lógica pura) + `src/ui/Partida.tsx` (costura das telas) — o tutorial
  segue o mesmo molde

## Decisões

| # | Pergunta | Decisão |
|---|---|---|
| Q1 | Formato do tutorial | Partida guiada jogável, com as telas reais do jogo |
| Q2 | Duração | 3 turnos guiados + 3 livres, contra jogadas prontas do oponente |
| Q3 | Quando aparece | Convite "Primeira vez aqui?" no menu, uma vez por aparelho, com "Aprender" e "Agora não"; depois, só o botão "Como jogar" |
| Q4 | Explicações do `regras.md` | Aparecem no detalhe como "Como funciona", geradas do arquivo, sem copiar texto à mão |
| Q5 | Onde abre o catálogo | No menu inicial e no ☰ da partida |

**Premissas:**

- O motor não muda. As explicações vão para um JSON próprio, separado do `cartas.json`.
- O tutorial não é salvo: sair ou recarregar recomeça do zero, e a partida em andamento fica intacta.
- As jogadas do oponente só entram no estado quando a pessoa confirma. Assim, Desfazer funciona e nada vaza.
- Convite por link abre direto no online, sem passar pelo convite do tutorial. Quem já joga vê o convite uma vez.
- O texto do tutorial sai só do `regras.md`. O visual usa só artes que já estão no projeto, sem biblioteca nova.
- No catálogo não há informação de partida: abrir durante o jogo não revela nada do oponente.

**Pendências:** nenhuma.

## Roteiro do tutorial

Locais, na ordem: Baratie, Loguetown, Skypiea. A pessoa é o lado 0.

- **Deck da pessoa:** Boa Hancock, Luffy, Sanji, Zoro, Katakuri, Mihawk, Jaguar D. Saul, Oars, Crocus,
  Rayleigh, Jinbe, Jozu
- **Deck do oponente:** Alvida, Koby, Shu, Garp, Blueno, Yamato, Cracker, Sentomaru, Newgate, Shiryu,
  Ivankov, Arlong
- **Seed 1**, sem embaralhar: no turno 1 o oponente revela primeiro, e a Boa Hancock encontra a Alvida.

| Turno | Oponente | A pessoa joga | O que aprende |
|---|---|---|---|
| 1 | Alvida no Baratie, Koby no Loguetown | Boa Hancock no Baratie | Objetivo, custo, Poder e energia; arrastar e confirmar; **Ao Revelar** (destrói a Alvida); efeito do local (+1) |
| 2 | Shu no Skypiea | Luffy no Loguetown | Energia cresce e não acumula; Desfazer; **Constante** (o Koby tem 4, o Luffy vai de 3 para 8); quem está vencendo revela primeiro |
| 3 | Blueno no Baratie | Mihawk no Skypiea | O local muda a regra (Mihawk custa 4 e sai por 3); tocar e segurar abre o detalhe; Mihawk sozinho vai a 12 |
| 4 a 6 | Yamato no Loguetown; Sentomaru no Baratie; Newgate no Skypiea | Livre | Só uma dica curta por turno; no 6, a regra de desempate |

Se o local da jogada do oponente estiver cheio, ele usa o próximo com espaço. No fim aparece a tela de
resultado normal, com um resumo de como se vence e os botões "Jogar online", "Ver as cartas" e "Menu".

**Conferido no motor em 2026-12-26** com um script descartável: os 3 turnos guiados dão exatamente os
valores acima. Em 3.000 finais livres com jogadas aleatórias não houve erro, escolha pendente nem jogada
do oponente sem lugar; a pessoa venceu 66% das vezes. Sem jogar nada nos turnos livres, ela perde.

## Execução

Etapa A — menu

1. [x] `src/ui/MesmoCelular.tsx` — recebe de `Menu.tsx` os nomes, versos, decks e "Nova partida", com "Voltar"
2. [~] divergiu: "Cartas" entra na Etapa B e "Como jogar" na C, para não haver botão sem destino — `src/ui/Menu.tsx` — título, "Jogar online", "Mesmo celular", "Como jogar", "Cartas", som e instalar;
   "Continuar partida" e "Voltar para a sala" em destaque quando existirem
3. [~] divergiu: por ora só `menu | mesmo-celular`, pelo mesmo motivo — `src/App.tsx` — estado da tela inicial: `menu | mesmo-celular | tutorial | cartas`
4. [x] `src/index.css` — visual da tela inicial com artes de cartas ao fundo; cabe em 375×667 sem rolar

O fundo é o pôr do sol do verso Going Merry, desenhado em CSS, com um leque de 5 personagens sorteados a cada
abertura. Em 375×667 com "Continuar partida" a tela está no limite: a linha "Como jogar" + "Cartas" vai exigir
encolher o leque ou juntar som e instalar numa linha só.

Etapa B — catálogo de cartas

5. [x] `scripts/explicacoes-lib.ts` — lê as tabelas de "Como ler cada carta" e liga cada linha às cartas citadas,
   com um mapa de nomes curtos ("Roger" → `roger`); nome não reconhecido é erro
6. [x] `docs/regras.md` — passar a linha solta de Kuma e Arlong para a tabela, com o mesmo texto
7. [x] `scripts/cartas.ts` — gerar também `src/dados/explicacoes.json` e falhar se houver erro
8. [x] `.gitignore` — ignorar o `explicacoes.json`, como o `cartas.json`
9. [~] divergiu: "Prioridade de revelação" é regra geral, sem carta, e fica de fora — `tests/explicacoes.test.ts` — toda linha das tabelas chega a pelo menos uma carta; id inexistente falha
10. [~] divergiu: `src/ui/filtroCartas.ts`, porque `catalogo.ts` e `Catalogo.tsx` se confundem no Windows — busca sem acento e filtros por tipo, categoria e custo, em lógica pura (a Fase 5
    reaproveita)
11. [x] `tests/ui/filtroCartas.test.ts` — sem filtro traz as 107; busca sem acento; filtros combinados; resultado vazio
12. [x] `src/ui/TextoCarta.tsx` — habilidade, frase, "Como funciona" e cartas criadas, extraído de `DetalheCarta.tsx`
13. [x] `src/ui/DetalheCarta.tsx` — usar o `TextoCarta`; na partida, "Como funciona" começa fechado
14. [x] `src/ui/Catalogo.tsx` — grade, busca, filtros e detalhe; artes alternativas à vista no detalhe; aviso
    quando nada é encontrado
15. [x] `src/ui/Planejamento.tsx` — "Cartas do jogo" no ☰, por cima da partida e sem perder a jogada montada

Uma combinação aparece no detalhe de toda carta citada na linha, no caso ou na explicação (o Jinbe mostra a da Big
Mom). Nome novo na 1ª tabela que não seja de uma carta faz `npm run cartas` falhar: acrescente em `APELIDOS`. No menu,
"Cartas" divide a linha com "Mesmo celular", então a altura não mudou.

Etapa C — tutorial

16. [~] divergiu: `src/ui/tutorial-roteiro.ts`, porque `tutorial.ts` e `Tutorial.tsx` se confundem no Windows — decks, locais, seed, falas e jogadas prontas; lógica pura que monta a partida, barra
    jogada fora do roteiro com uma dica e aplica as do oponente ao confirmar
17. [x] `tests/ui/tutorial.test.ts` — os 3 turnos dão os valores do roteiro (Luffy 8, Mihawk 12, Alvida
    destruída); jogada errada é barrada; a partida chega ao fim em 200 finais livres sorteados por seed
18. [x] `src/ui/Planejamento.tsx` — espaço para o balão do guia, destaque da carta e do local da vez, e
    "Sair do tutorial" no lugar de "Desistir"
19. [x] `src/ui/Tutorial.tsx` — costura planejamento, revelação e fim, como `Partida.tsx`, sem tela de privacidade
20. [x] `src/ui/Menu.tsx` — convite da primeira vez, lembrado no aparelho
21. [x] `src/index.css` — balão que não cobre a mão nem o local em destaque; respeita "reduzir movimento"

O balão ocupa o topo da partida, no lugar da linha do oponente, e em tela baixa as colunas estreitam: nada da mesa nem da
mão fica coberto. No menu, "Mesmo celular" voltou a ter a linha toda, e "Como jogar" divide a de baixo com "Cartas".

## Verificação

- Comandos: `npm run lint` · `npm test` · `npm run build`
- Roteiro manual, no celular (375 px): 1. primeira abertura mostra o convite; "Agora não" e reabrir: não volta;
  2. tutorial inteiro, tentando a carta errada e confirmar sem jogar; 3. sair no meio com uma partida salva: "Continuar
  partida" ainda funciona; 4. catálogo: buscar "hancock", filtrar custo 1, abrir Big Mom e ler "Como funciona";
  5. abrir o catálogo no meio de um turno e voltar com as jogadas no lugar; 6. modo avião: tutorial e catálogo com
  todas as artes; 7. link de convite continua abrindo a sala.
- Desktop: menu, catálogo e tutorial com mouse.
- Com a família: alguém que nunca jogou faz o tutorial e joga um turno sem ajuda.

## Revisão

- Nenhum arquivo de `src/motor/` nem `docs/cartas.csv` mudou.
- Cada fala do tutorial confere com o `regras.md`.
- "Mesmo celular" e online seguem iguais depois da mudança no `Planejamento.tsx`.
