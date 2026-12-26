# Regras — Guerra dos Melhores

Baseado no Marvel Snap, com tema One Piece. Este arquivo tem só o que foi definido por escrito.
O que ainda está em aberto fica em [`duvidas.md`](duvidas.md) até ser respondido e trazido para cá.

## Objetivo

Vencer em pelo menos 2 de 3 locais ao final de 6 turnos, acumulando mais Poder do que o oponente
nas áreas disputadas.

## Estrutura da partida

- **Baralho e mão inicial.** Cada jogador usa um deck de 12 cartas e começa a partida com 3 cartas.
- **Montagem do deck.** Não pode ter cartas repetidas. Não há restrição de custo nem de raridade.
  Cartas geradas (`tipo=token` no CSV) não entram no deck; Oars entra normalmente.
- **Aparência.** O jogador escolhe o verso do deck (princesas, Going Merry ou caveira) e, nas
  cartas com mais de uma arte, qual arte usar. O Gigante é exceção: a arte é sorteada quando o
  local aparece.
- **Duração e energia.** A partida padrão tem 6 turnos, e cada jogador compra uma carta no início
  de cada rodada, inclusive no turno 1 (a mão do turno 1 tem 4 cartas). A energia disponível é
  igual ao número do turno (1 no turno 1, até 6 no turno 6) e paga o custo das cartas. A energia
  que sobra **não** acumula.
- **Mão e deck.** Não há máximo de cartas na mão. Se o deck acabar, o jogador só deixa de comprar;
  a partida continua normalmente.
- **Desistência.** O jogador pode desistir da partida; quem desiste perde, e conta como derrota no
  histórico. Não há aposta nem pontos por partida.
- **Turnos simultâneos.** Os dois jogadores escolhem e posicionam as cartas ao mesmo tempo, sem
  saber o que o adversário jogou na rodada até a revelação.
- **Desfazer.** Depois de confirmar, o jogador ainda pode voltar atrás e mudar as jogadas enquanto o
  oponente não tiver confirmado.
- **Ordem de revelação.** Quem estiver vencendo a partida revela as cartas primeiro no turno
  seguinte (a placa com o nome do jogador que tem prioridade fica destacada). Em caso de empate, o
  jogo sorteia quem começa a revelar.
- **Revelação.** O primeiro jogador revela todas as suas cartas, na ordem em que as jogou; depois o
  outro faz o mesmo.

## Locais e cartas

- **Os 3 locais.** Há três campos na mesa, revelados um por turno nos três primeiros turnos. Cada
  local tem um efeito próprio que altera regras ou atributos das cartas. Os 3 locais são sorteados
  entre os 20 (Ruínas fica fora do sorteio) e não se repetem na mesma partida. Pode-se jogar cartas
  num local ainda não revelado.
- **Direita e esquerda.** São da mesa, iguais para os dois jogadores. Um efeito "no local à
  direita" de uma carta que está no local da ponta direita não faz nada.
- **Limite de espaço.** Cada local comporta no máximo 4 cartas de cada jogador.
- **Mover cartas.** Quando o jogador escolhe o destino, só pode escolher locais com espaço. Quando o
  destino é aleatório, só entram no sorteio locais com espaço.
- **Ordem no local.** As cartas ficam na ordem em que chegaram ao local; a que é movida ocupa o
  próximo espaço livre (num local com uma carta, o segundo). Quando várias são destruídas juntas, é nessa ordem.
- **Carta virada destruída.** Não volta de jeito nenhum, nem com Brook, Blueno ou Mansherry.
- **Destruída e descartada.** Destruída sai do campo; descartada sai da mão ou do deck. As duas vão
  para a mesma pilha de descarte. A carta descartada é revelada aos dois jogadores.
- **Poder negativo.** O Poder pode ficar negativo. As cartas que impedem redução de Poder (Jozu,
  Rayleigh) também impedem as reduções causadas por locais.
- **Atributos.** Toda carta mostra o custo de energia (canto superior esquerdo, círculo azul), o
  Poder (canto superior direito, círculo vermelho) e o texto da habilidade.

## Tipos de carta

| Tipo | Como reconhecer | Exemplos |
|---|---|---|
| Sem habilidade | Só uma frase em itálico | Alvida, Mini Buggy |
| Ao Revelar | Texto começa com **Ao Revelar:** | Oden, Bon Clay |
| Constante | Texto começa com **Constante:** | Rayleigh, Foxy |
| Sem tipo / condicional | Texto de regra sem prefixo | Koby, One Piece |

## Desempate

- **Vitória por poder total.** Se cada jogador vencer 1 local e o terceiro terminar empatado, vence
  quem tiver a maior soma de Poder nos 3 locais juntos. O mesmo vale se os 3 locais empatarem.
- **Uma vitória e dois empates.** Quem venceu o único local vence a partida.
- **Empate total.** A partida só termina empatada se os dois jogadores tiverem exatamente a mesma
  pontuação total.

## Como ler cada carta

O texto das cartas está em [`cartas.csv`](cartas.csv). Aqui fica como cada uma funciona quando o
texto sozinho não basta. "Neste local" afeta os dois lados, salvo quando a carta diz "suas" ou "do
oponente".

| Carta | Como funciona |
|---|---|
| Franky | Funde-se com uma carta aleatória sua no mesmo local. O Franky sai e a outra carta ganha o Poder **atual** do Franky + 2 (com 4 de Poder, +6). |
| Brook | Volta com o dobro do Poder **atual**. Sem limite de voltas. |
| Smoker | Suas cartas jogadas neste local não contam Poder durante a partida; os Ao Revelar delas só acontecem no fim. |
| Nico Robin | Nenhuma carta entra no local (jogada, invocada ou movida), dos dois lados. |
| Fujitora | Troca custo e Poder de todas as outras cartas no local, menos ele mesmo. |
| Chopper / Rumble Ball | A Rumble Ball só tem efeito com o seu Chopper em campo (qualquer local). Ela transforma o seu Chopper em Monster Point; o do oponente não muda. |
| Crocodile | Enche de Areia os espaços vazios dos dois lados do local. |
| Law | Com o Law em campo, cada carta revelada (dos dois jogadores) faz o Ao Revelar e depois é movida para um local aleatório com espaço. O próprio Law não se move. |
| Big Mom | Remove um dos outros locais: todas as cartas dele contam como destruídas (quem reage a ser destruído reage) e ele deixa de contar (a mesa fica com 2 locais). Com 2 locais, quem vence os 2 ganha; 1 a 1 ou os 2 empatados vão para a soma total do Poder. |
| Onigashima | No fim do 4º turno vira Ruínas e as cartas dele são destruídas, mas o local continua contando para a vitória. |
| Roger | A partida passa a ter 7 turnos, mesmo sem comprar o One Piece. No 7º turno a energia é 7. |
| Doflamingo | Se o lado dele estiver cheio, não puxa nada. |
| Marco | Invoca todas as suas cartas descartadas (não as destruídas) em locais aleatórios. |
| Bon Clay | Descarta uma carta aleatória da mão do oponente e vira uma cópia dela, como se a jogasse ali naquele momento (o Ao Revelar dispara). |
| Sabo | O jogador escolhe as cartas da própria mão que descarta. |
| Koby | O dono move o Koby durante a fase de jogar cartas, para qualquer local com espaço. O espaço que ele deixa já pode ser usado pelo dono no mesmo turno. O oponente só vê o movimento quando os dois confirmam: ele acontece no começo da revelação, antes de qualquer carta jogada. |
| Sugar | Transforma em Boneco todas as cartas com Poder 4 ou menos no local onde ela foi jogada, menos ela mesma. |
| Wapol, Rebeca | Afetam os dois lados do local, inclusive as suas cartas. |
| Baby 5 | Destrói uma carta de qualquer lado, menos ela mesma. Se a carta sorteada não puder ser destruída, o efeito falha. |
| Shirahoshi | O Rei dos Mares entra no mesmo local. |
| Mansherry | A carta destruída volta para o mesmo local, inclusive tokens, sem limite de voltas. Ela nunca salva a si mesma nem cartas ainda viradas. |
| Cavendish | O +4 do 5º turno dura até o fim da partida. |
| Cracker | Cria o Soldado Biscoito só do lado dele; com o local cheio, não cria. |
| Carrot, Garp | Contam cartas dos dois jogadores. |
| Shiryu, Impel Down | "Todo turno" começa a contar no turno em que a carta foi jogada. |
| Vegapunk | O jogador escolhe o alvo na hora da revelação (a revelação pausa). Com o Bon Clay, ele vê a mão do oponente para escolher. |
| Wano | Os +3 de energia valem só no turno em que o local é revelado. |
| Thriller Bark | Destrói a primeira carta que cada jogador jogar ali na partida. |
| Marineford | A carta vem aleatória do deck, não paga custo e dispara o Ao Revelar. |
| Laugh Tale | Quem vence ali ganha +4 em cada um dos outros dois locais. |
| Dressrosa, Sugar | "Virar boneco" troca a carta por um Boneco 1/1 sem habilidade. |
| Amazon Lily | "Efeito anulado" inclui Ao Revelar e Constante. |
| Zou | No começo de cada turno troca de posição com outro local aleatório. As cartas ficam onde estavam: as que estavam embaixo do Zou passam a estar no outro local e a sofrer o efeito dele. |
| Kuma | Embaralha a mão de cada jogador no deck; o oponente compra (mão que tinha − 1) e o dono compra (mão que tinha + 1). |
| Arlong | Embaralha 2 Homens Peixe no deck do oponente. |

### Combinações

| Caso | Como funciona |
|---|---|
| Brook com Mansherry | O Brook recebe +2 da Mansherry e depois o Poder atual (com o +2) é dobrado. O Blueno não dispara a Mansherry. |
| "À direita" depois da Big Mom | Jinbe e Kid afetam o local vizinho que sobrou; o Zou troca com o local que sobrou. |
| Poder definido (Pudding, Calm Belt, Hina, Amazon Lily) | Vira o valor; bônus posteriores somam por cima e os Constantes continuam valendo. |
| Loguetown | Todo Ao Revelar acontece 2 vezes (Big Mom remove 2 locais, Roger e Chopper embaralham 2 cartas). O Bon Clay descarta 1 carta e o Ao Revelar da cópia acontece 2 vezes. |
| Teach e Arlong Park | Anulam todos os Constantes do local, inclusive Vegapunk, Law e Robin. O Teach não anula a si mesmo; a Arlong Park anula o Teach. |
| Magellan | Destrói as cartas com Poder 0 ou menos no fim do turno, mesmo as que entraram nele. |
| Fujitora em custo 0 | Rumble Ball e One Piece viram 0/0; Alvida vira 3 de custo e 0 de Poder. |
| Prioridade de revelação | Quem vence mais locais; empate → soma do Poder; empate → sorteio. |
| Cartas do Smoker | Viradas, ocupando espaço. Não sofrem Ao Revelar de cartas já reveladas, mas sofrem os Constantes do campo. |
| "Jogar uma carta" | Só conta carta vinda da mão (Garp, Hina, Rob Lucci, Shiryu, Thriller Bark, Calm Belt, Amazon Lily). |
| Nami | A carta volta para a mão do jeito que estava (bônus e reduções), com +1 de custo. |
| Oden, Magellan | Não incluem a si mesmos ("suas cartas" / "cartas aqui"). O Magellan afeta os dois lados. |
| Marco | As cartas invocadas disparam o Ao Revelar. |
| Thriller Bark | A primeira carta é revelada (com Ao Revelar) e depois destruída. |
| Yamato | Conta todas as cartas do oponente no local, inclusive as viradas. |
| Mansherry | A carta volta com os bônus e reduções que tinha, e ganha +2. |
| Big Mom | As cartas do local removido são destruídas mesmo com Bartolomeo ou Jozu, uma a uma, na ordem em que estão no local. O Jozu não volta sozinho, só com a Mansherry. |
| Big Mom com Brook ou Blueno | Eles vão para outro local aleatório com espaço, com o bônus de sempre; sem espaço, ficam destruídos. |
| Big Mom com Mansherry | As cartas destruídas do dono voltam em outro local aleatório com espaço, com +2. Se a Mansherry estiver no local removido, só salva as que estão na frente dela. |
| Zou | Começa a trocar no turno seguinte ao que apareceu. |
| Mover (Sunny, Dragon, Law, Blueno) | Sempre para outro local com espaço; sem espaço, a carta fica. |
| Brook com Mansherry | O Brook volta num local aleatório. |
| Cavendish | +4 se estiver em campo no 5º turno ou for jogado nele. |
| Baby 5 | Só sorteia entre cartas reveladas (as viradas do Smoker escapam). |
