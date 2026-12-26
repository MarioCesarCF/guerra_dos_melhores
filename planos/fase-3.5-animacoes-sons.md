# fase-3.5-animacoes-sons — Animações e sons

**Estado:** `entregue e testado nos celulares` · 2026-12-26 (as assinaturas de cartas e locais, no fim, ainda não)

## Pedido

Dar vida à partida: cada acontecimento visível tem uma animação reconhecível e um som, no mesmo
celular e no online. Pronto quando dá para entender o que houve sem ler a narração, o mudo fica salvo
no aparelho, "reduzir movimento" é respeitado, os sons tocam sem internet e "Pular" continua
funcionando.

## Classificação

Natureza: feature · Toca: tela de revelação, mesa, carta, fim, menu, CSS, precache · Dado externo:
nenhum · Nível: leve (não toca motor, banco nem regras)

## Contexto lido

- `PLANO.md` §7 — critério de pronto e limites da fase
- `src/ui/Revelacao.tsx` — toca os instantâneos do motor em sequência, com tempos fixos; é usada nos
  dois modos, então uma mudança vale para ambos
- `src/motor/tipos.ts` (`Evento`) — os 14 eventos que o motor já emite
- `src/ui/Mesa.tsx` — a carta destruída some no quadro seguinte: a saída precisa do quadro anterior
- `src/index.css` — hoje só existem `virar` (destaque) e `esperar` (aguardando)
- `vite.config.ts` — o precache não inclui áudio
- **Referência:** `src/ui/eventos.ts` — uma tabela evento → frase; animação e som seguem o mesmo molde

## O que cada evento faz

| Evento | Animação | Som |
|---|---|---|
| `revelou` | Vira do verso para a frente | Carta virando |
| `ocultou` | Balança e continua virada | Abafado |
| `localRevelado` | O local aparece grande no centro, vira, mostra a habilidade e vai para o lugar dele | Tambor curto |
| `moveu` | Desliza de um local para o outro | Vento |
| `trocouLocais` | As duas colunas deslizam | Vento |
| `destruiu` | Treme, racha e some | Impacto |
| `descartou` | Aparece de frente, com o nome, no lado do dono; fica cinza e cai | Carta caindo |
| `criou` | Cresce do nada, uma carta depois da outra | Estalo |
| `poder` | O número salta; verde sobe, vermelho desce | Agudo sobe / grave desce |
| `transformou` | Gira e troca a arte | Brilho |
| `localRemovido` | Escurece e afunda | Impacto grave |
| `turno` | Faixa "Turno N" passa na tela | Sino |
| `fim` | Vencedor em destaque, com confete | Vitória ou derrota |
| `comprou` | Nenhuma: compra é privada | Nenhum |

Fora da revelação: carta pousando ao ser jogada e aviso sonoro quando o oponente confirma (online).

## Decisões

| # | Pergunta | Decisão |
|---|---|---|
| Q1 | Origem dos sons | Gerados por código (Web Audio): sem arquivos, sem licença, funcionam offline |
| Q2 | Música de fundo | Sim, instrumental e em todas as telas: 24 faixas animadas em rodízio sorteado, escolhidas por voto em 2026-12-23 e geradas por código (19 originais, 2 em domínio público e 3 só de tambores, inspiradas em ritmos tradicionais). O instrumento é sorteado a cada música: violão quase sempre, flauta, gaita e sanfona de vez em quando. As 8 de batalha têm tambores na maior parte das vezes; a "Tambores do Amanhecer", sempre; as outras 10, de vez em quando. A percussão são gravações reais (`public/sons`) da [VCSL](https://github.com/sgossner/VCSL), em CC0: Bass Drum 1, Conga, Snare Drum Modern 3, Shaker Small e Agogo Bells. As aberturas e o Binks no Sake ficam de fora: a melodia tem direitos autorais e o site é público. Liga e desliga separado dos efeitos |
| Q3 | Ritmo | Revisto em 2026-12-23, estava rápido demais: 0,9 a 3,2 s por passo, uma cena de cada vez (turno, local, invocadas), e o 1º local também vira na abertura. "Pular" continua |
| Q4 | Vibração do celular | Só ao destruir e no fim; o iPhone não oferece isso na web |
| Q5 | Nomes piratas na lista do deck | Deck = Porão, Mão = Tripulação, Campo = Convés, Cemitério = Fundo do Mar |

**Premissas:** só CSS e a API de animação do navegador, sem biblioteca nova; o motor não muda; o som
começa ligado e só depois do primeiro toque, como o celular exige; "reduzir movimento" troca os
deslocamentos por um esmaecer curto e mantém os sons; a animação nunca mostra informação privada.

**Pendências:** nenhuma.

## Execução

Etapa A — base e animações

1. [x] `src/ui/animacoes.ts` — tabela evento → efeito e duração, pura e testável
2. [x] `src/ui/animacoes.ts` — a partir de dois quadros, listar quem entrou, saiu e mudou de local
3. [x] `tests/ui/animacoes.test.ts` — todo tipo de `Evento` tem entrada; `comprou` não anima; descarte mostra a carta (decisão de 2026-12-23)
4. [x] `src/ui/Revelacao.tsx` — usar a duração da tabela no lugar dos tempos fixos
5. [x] `src/ui/Mesa.tsx` — manter a carta que saiu na tela até a animação acabar; deslizar quem mudou de local
6. [x] `src/ui/Carta.tsx` — virar, transformar e saltar o Poder
7. [x] `src/ui/Planejamento.tsx` — carta pousando ao ser jogada
8. [x] `src/index.css` — animações e a versão para "reduzir movimento"

Etapa B — momentos especiais (fecha depois da ideia da família)

9. [x] `src/ui/Revelacao.tsx` — faixa de turno e abertura "Hora da revelação!"
10. [x] `src/ui/Fim.tsx` — comemoração do vencedor

Etapa C — sons

10b. [x] `src/ui/musicas.ts` — as faixas em notação de texto, com teste de compasso
11. [x] `src/ui/som.ts` — sons gerados, liberação no primeiro toque, mudo salvo no aparelho
12. [x] `src/App.tsx` — liberar o áudio no primeiro toque; silêncio em segundo plano
13. [x] `src/ui/Planejamento.tsx` — "Som ligado/desligado" no menu ☰
14. [x] `src/ui/Menu.tsx` — o mesmo botão na tela inicial
15. [x] `src/ui/Revelacao.tsx` — tocar o som de cada passo; "Pular" cala o que estiver tocando
16. [x] `src/ui/online/PartidaOnline.tsx` — aviso quando o oponente confirma
17. [x] `tests/ui/som.test.ts` — mudo salvo; sem suporte a áudio, o jogo segue sem erro

## Verificação

- Comandos: `npm run lint` · `npm test` · `npm run test:regras` · `npm run build`
- Roteiro manual, no celular: 1. partida inteira no mesmo aparelho e outra online, reconhecendo cada
  efeito da tabela; 2. "Pular" no meio de uma animação; 3. mudo, fechar e abrir: continua mudo;
  4. "reduzir movimento" ligado; 5. modo avião com som; 6. celular mais fraco da família sem travar.

## Revisão

- O placar final é o mesmo com e sem "Pular".
- Nenhum arquivo de `src/motor/` mudou.

## Ajustes pedidos em 2026-12-23

- **Carta em destaque:** destruída, descartada, devolvida à mão, embaralhada no deck ou invocada (menos os tokens) aparece grande
  no centro e depois vai para o lugar dela. Cada uma é uma cena própria (`dividir` em `animacoes.ts`). Cartas da mão que voltam ao
  deck (Kuma) aparecem viradas, para não revelar a mão.
- **Zou:** só a imagem dos locais viaja; as cartas ficam paradas.
- **Local removido:** som de trovão; os locais que ficam se juntam no centro da mesa, sem o "Removido".
- **Música:** volume igual ao da tela de comemoração.

## Assinatura de cada carta e local (2026-12-26)

Ao aparecer (revelada, criada, transformada ou invocada), cada carta, token e local solta um efeito próprio.

- São 23 efeitos reaproveitados (fogo, gelo, raio, corte, pétalas…), com cor e intensidade por carta. A escolha está em
  `ASSINATURA`, em `src/ui/assinaturas.ts`: para trocar, basta mudar a linha da carta.
- Os tempos da revelação não mudaram: o efeito cabe no passo que já existia. O motor também não mudou.
- Carta virada ou escondida pelo Smoker não solta efeito. "Reduzir movimento" mostra só um brilho na cor da carta.
- Carta nova no CSV sem assinatura faz o teste falhar.
- [ ] Assistir nos celulares, inclusive no mais fraco.

## Golpes que atingem o alvo (2026-12-26)

Zoro, Boa Hancock, Akainu, Usopp, Shu, Pudding, Nami, Doflamingo, Franky, Oden e Baby 5 lançam algo que voa até cada alvo e estoura
nele. Só depois vem o efeito (destruir, perder Poder, mudar de lado).

- O motor ganhou o evento `mirou` (quem, com qual carta, em quem), gravado onde os alvos são sorteados. Nenhuma regra mudou, mas a
  versão do motor sim: no online, os dois celulares precisam estar atualizados.
- O que voa, a cor e a reação do alvo estão em `GOLPE`, em `src/ui/golpes.ts`.
- Cada golpe é uma cena de 1,25 s a mais. Sem alvo, não há cena.
- O Bon Clay, que mira na mão do oponente, fica de fora: o alvo é secreto até o descarte.
- [ ] Assistir nos celulares, inclusive no mais fraco.
