# fase-3.5-animacoes-sons — Animações e sons

**Estado:** `em grill` · 2026-12-22 (falta a ideia da família, ver Pendências)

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
| `localRevelado` | A faixa vira do verso para a arte | Tambor curto |
| `moveu` | Desliza de um local para o outro | Vento |
| `trocouLocais` | As duas colunas deslizam | Vento |
| `destruiu` | Treme, racha e some | Impacto |
| `descartou` | Fica cinza e cai, no painel do dono (com o verso, se a carta era secreta) | Carta caindo |
| `criou` | Cresce do nada | Estalo |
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
| Q1 | Origem dos sons | *(proposta)* Gerados por código (Web Audio): sem arquivos, sem licença, funcionam offline |
| Q2 | Música de fundo | *(proposta)* Não nesta fase |
| Q3 | Ritmo | *(proposta)* Manter perto do atual (0,75 a 1,5 s por passo), com "Pular" |
| Q4 | Vibração do celular | *(proposta)* 🆕 fora do pedido: só ao destruir e no fim; o iPhone não oferece isso na web |
| Q5 | Nomes piratas na lista do deck | *(proposta)* Deck = Porão, Mão = Tripulação, Campo = Convés, Cemitério = Baú de Davy Jones. Até decidir, ficam os nomes comuns |

**Premissas:** só CSS e a API de animação do navegador, sem biblioteca nova; o motor não muda; o som
começa ligado e só depois do primeiro toque, como o celular exige; "reduzir movimento" troca os
deslocamentos por um esmaecer curto e mantém os sons; a animação nunca mostra informação privada.

**Pendências:**
- "Alguma coisa mais legal" nas animações — a família vai contar — pode mudar a tabela e a etapa B.
- Q1 a Q5 — você confirma.

## Execução

Etapa A — base e animações

1. [ ] `src/ui/animacoes.ts` — tabela evento → efeito e duração, pura e testável
2. [ ] `src/ui/animacoes.ts` — a partir de dois quadros, listar quem entrou, saiu e mudou de local
3. [ ] `tests/ui/animacoes.test.ts` — todo tipo de `Evento` tem entrada; `comprou` não anima; descarte de carta secreta não revela qual é
4. [ ] `src/ui/Revelacao.tsx` — usar a duração da tabela no lugar dos tempos fixos
5. [ ] `src/ui/Mesa.tsx` — manter a carta que saiu na tela até a animação acabar; deslizar quem mudou de local
6. [ ] `src/ui/Carta.tsx` — virar, transformar e saltar o Poder
7. [ ] `src/ui/Planejamento.tsx` — carta pousando ao ser jogada
8. [ ] `src/index.css` — animações e a versão para "reduzir movimento"

Etapa B — momentos especiais (fecha depois da ideia da família)

9. [ ] `src/ui/Revelacao.tsx` — faixa de turno e abertura "Hora da revelação!"
10. [ ] `src/ui/Fim.tsx` — comemoração do vencedor

Etapa C — sons

11. [ ] `src/ui/som.ts` — sons gerados, liberação no primeiro toque, mudo salvo no aparelho
12. [ ] `src/App.tsx` — liberar o áudio no primeiro toque
13. [ ] `src/ui/Planejamento.tsx` — "Som ligado/desligado" no menu ☰
14. [ ] `src/ui/Menu.tsx` — o mesmo botão na tela inicial
15. [ ] `src/ui/Revelacao.tsx` — tocar o som de cada passo; "Pular" cala o que estiver tocando
16. [ ] `src/ui/online/PartidaOnline.tsx` — aviso quando o oponente confirma
17. [ ] `tests/ui/som.test.ts` — mudo salvo; sem suporte a áudio, o jogo segue sem erro

## Verificação

- Comandos: `npm run lint` · `npm test` · `npm run test:regras` · `npm run build`
- Roteiro manual, no celular: 1. partida inteira no mesmo aparelho e outra online, reconhecendo cada
  efeito da tabela; 2. "Pular" no meio de uma animação; 3. mudo, fechar e abrir: continua mudo;
  4. "reduzir movimento" ligado; 5. modo avião com som; 6. celular mais fraco da família sem travar.

## Revisão

- O placar final é o mesmo com e sem "Pular".
- Nenhum arquivo de `src/motor/` mudou.
