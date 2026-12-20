# Dúvidas abertas

Responda embaixo de cada item (ou só com o número no chat). Cada resposta vai para `regras.md` ou
corrige o `cartas.csv`. Os itens **A** bloqueiam o CSV, os **B** bloqueiam o motor e os **C** são de
cartas específicas e podem ser respondidos aos poucos.

## A. Versões das cartas e conteúdo do CSV

**A1. Versões diferentes da mesma carta.** As folhas 14, 23 e 24 trazem dez cartas com números ou
texto diferentes das folhas 1 a 6. No CSV usei a versão das folhas 14/23/24, supondo que seja a
mais nova. Confirma? Sim

| Carta | Folhas 1–6 | Folhas 14/23/24 (está no CSV) |
|---|---|---|
| Franky | 3/4, funde e +4 | 3/4, funde e **+2** |
| Rumble Ball | "Transforma Chopper no Monster Point." | "É devorada por Chopper que vira o Monster Point." |
| Alvida | 0/2 | 0/**3** |
| Oden | 4/6, "O oponente compra uma carta, recebe Poder igual ao dela." | 4/**4**, "Duas cartas aleatórias suas recebem +3 de Poder." |
| Eustass Kid | 2/4, local à direita +4 | 2/**3**, local à direita **+3** |
| Marshall D. Teach | 6/8, rouba a habilidade Constante de uma carta do oponente | 4/6, **Constante:** Ao Revelar e Constante não funcionam neste local |
| Monkey D. Dragon | "cartas **no** oponente" | "cartas **do** oponente" (só o erro de digitação) |
| Almirante Kizaru | "Duas cartas aleatórias suas recebem +3 de Poder." | "Descarta a carta do topo do deck do oponente e recebe Poder igual ao dela." |
| Trafalgar D. Law | sem prefixo | com prefixo **Constante:** |
| Sunny | 2/3, move para o local à esquerda, +1 | 2/**4**, move para locais aleatórios, **+2** |

**A2. Calm Belt** aparece com dois textos: "Poder base alterado para 1" (folha 11) e "Poder
diminuído (ou aumentado) para 1" (folha 13). No CSV usei o da folha 13. Qual vale? Folha 13.

**A3. Cartas geradas (tokens).** Areia, Homem Peixe, Pirata Bestial, Mini Buggy, Boneco, Gigante,
Rei dos Mares, Pacifista, Soldado Biscoito, Rumble Ball, Monster Point e One Piece só aparecem
criadas por outra carta ou por um local. Marquei como `tipo=token`: elas não entram na montagem de
deck. Está certo? E **Oars** (5/13, sem habilidade): é carta normal de deck? Sim e sim.

**A4. Versos.** Há três versos (princesas, Going Merry na lua, caveira). Eles só mudam a
aparência (o jogador escolhe o verso do deck) ou cada um marca um conjunto de cartas? O jogador escolhe o verso do deck.

**A5. Variantes de arte.** Vivi (3 artes), Shirahoshi, Rebeca, Carrot e Gigante (2 artes cada) estão
na coluna `imagem` separadas por `|`. Quem escolhe a arte: o jogador no deck, ou ela é sorteada? O jogador escolhe, menos o gigante, ele é sorteado no momento que o local aparece.

**A6.** ~~Capa das folhas 16/17~~ Respondido: a imagem do navio é o **verso dos locais**
(`verso-local.png` em `recortes.csv`). Cada local é um cartão dobrado (duas faixas = um local). A
folha 32 é uma montagem, não é carta.

## B. Regras gerais que o resumo não cobre

**B1. Compra no turno 1.** Começa com 3 e compra no início de cada rodada. No turno 1 a mão já
tem 4? (No Snap, sim.) Sim

**B2. Energia que sobra** acumula para o turno seguinte? (No Snap, não.) Não

**B3. Deck.** Pode ter cópias repetidas da mesma carta? Há outra restrição (custo, quantidade de
"lendárias")? Qual é o máximo de cartas na mão (no Snap, 7)? O que acontece se o deck acabar? Não pode ter cartas repetidas. Não tem restrição de custo ou quantidade nem raridade. Sem máximo. Jogador não compra (só isso), mas o jogo continua da mesma forma.

**B4. Ordem dentro do turno.** O primeiro jogador revela todas as cartas dele, na ordem em que
jogou, e depois o outro faz o mesmo? (É assim no Snap.) Sim

**B5. Sorteio dos locais.** Os 3 locais saem aleatoriamente dos 20 (Ruínas fora)? Pode sair o mesmo
local duas vezes? E as cartas podem ser jogadas num local que ainda não foi revelado? Locais aleatórios. Não pode repetir local na mesma partida. Sim.

**B6. "À direita".** Jinbe e Kid falam do local à direita. Direita de quem: de cada jogador (para o
oponente fica invertido) ou da mesa? Se a carta estiver no local da ponta direita, o efeito não faz
nada? Direita da mesa, se ficar na ponta o efeito não faz nada.

**B7. Desempate em outros casos.** O texto cobre "1 a 1 e um empatado". E 1 vitória e 2 empates, ou
os 3 locais empatados: também decide pela soma do Poder? 1 vitória e dois empatados, o jogador que ganhou 1 vence a partida, já três locais empatados decide na soma total.

**B8. Snap / cubos.** Existe aposta (dobrar) ou desistência como no Snap? O registro de partidas
pede "pontos": o que são os pontos de uma partida? Ainda não vamos ter aposta, mas desistência pode ter. Não tem pontos na partida. 

**B9. Mover cartas.** Mover para um local lotado (4 cartas) falha, ou a carta fica onde está? Vale
para Sunny, Law, Dragon, Blueno e Zou. Se o jogador escolhe para onde mover ele só pode escolher espaços vazios, se for aleatório, só deve considerar espaços vazios. Zou é um caso a parte, ele troca de lugar com um outro local, mas sem mexer nas cartas.

**B10. "Destruída", "descartada" e "removida"** são coisas diferentes? Hoje entendo assim:
destruída sai do campo; descartada sai da mão ou do deck; as duas vão para a mesma pilha. É isso? Sim

**B11. Modificadores de Poder.** Poder pode ficar negativo (o Mini Buggy já é −1)? E "redutor de
poder" (Kuma, Jozu, Rayleigh) inclui só os negativos causados por cartas, ou também os de locais
(Punk Hazard, Impel Down)? Pode ficar negativo e as cartas que evitam a redução também evitam a redução dos locais. Detalhe especial para o Kuma, a carta não está boa, vamos precisar ajustar.

## C. Cartas que precisam de definição

- **C1. Franky:** a carta com que ele se funde é escolhida pelo jogador ou aleatória? Precisa
  estar no mesmo local? Ao se fundir, ele sai e a outra fica com o Poder dela + 4 (ou + 2)? A carta é escolhida aleatória e tem de estar no mesmo local e o Franky some e a carta ganha +6 (no total).
- **C2. Brook:** "dobro do poder" é o Poder base ou o atual? Volta uma vez só? Poder atual e não tem limite de volta.
- **C3. Smoker:** as cartas ocultas contam Poder durante a partida? Os Ao Revelar delas acontecem só
  no fim do jogo? As cartas não contam poder e o Ao Revelar é só no final
- **C4. Nico Robin:** "nenhuma carta pode ser adicionada" bloqueia jogar cartas ali, ou só cartas
  criadas e movidas? Vale para os dois lados? Nenhuma carta entra, nem jogada, nem invocada e nem movida. Vale para os dois lados.
- **C5. Fujitora:** "inverte" significa trocar o custo pelo Poder em cada carta? Sim, menos dele mesmo, mas de todas as outras no local que ele entrou.
- **C6. Chopper → Rumble Ball → Monster Point:** se a Rumble Ball for revelada sem Chopper em campo,
  o que acontece? O Monster Point entra no lugar do Chopper? Não, ela sozinha não tem efeito, precisa do chopper, mas não precisam estar no mesmo local. E a minha só muda o meu chopper e não o do outro jogador.
- **C7. Crocodile:** enche de Areia só o lado dele, ou também o do oponente? Enche os dois lados.
- **C8. Law (Constante):** move todas as cartas, dos dois lados, a cada turno em que alguma carta é
  revelada? O texto dele está ruim. O certo é algo assim: com ele em campo, cada carta revelada é movida. A carta revela (acontece o efeito Ao Revelar) e depois se move.
- **C9. Big Mom / Onigashima:** o local destruído vira Ruínas. As cartas que estavam nele são
  destruídas? O local ainda conta para vitória? São efeitos diferentes, Onigashima destrói as cartas nele e conta para vitória, já a Big Mom remove o local destruindo as cartas e ele não conta para a vitória (o tabuleiro fica com 2 locais)
- **C10. Roger:** "o jogo terá 7 turnos" vale mesmo se o One Piece não for comprado? No 7º turno a
  energia é 7? Sim e sim
- **C11. Doflamingo:** se o lado dele estiver cheio, a carta puxada fica onde? Não puxa
- **C12. Marco:** "descartadas" inclui as destruídas? Ele invoca todas? Invoca todas, mas apenas as descartadas, destruídas não, e em locais aleatórios.
- **C13. Bon Clay:** descarta uma carta aleatória da **mão** do oponente? Vira cópia com o Poder e a
  habilidade dela? Se for Ao Revelar, dispara? Sim, conta como jogar aquela carta naquele momento.
- **C14. Sabo:** descarta da própria mão, à escolha do jogador? Sim
- **C15. Koby:** mover conta como a jogada do turno? Pode ir para qualquer local? O dono do Koby move ele no momento que está jogando suas cartas, mas a movimentação só aparece para o oponente quando for o momento de revelar as cartas. Pode ir para qualquer lugar com espaço.
- **C16. Sugar:** "todas as cartas com poder 4 ou menos": em todos os locais e dos dois lados?
  Inclui ela mesma? Todas as cartas no local que ela for jogada, menos ela.
- **C17. Wapol e Rebeca:** "neste local / neste campo" afeta os dois lados, inclusive cartas suas? Sim
- **C18. Baby 5:** a carta destruída pode ser de qualquer lado, inclusive ela? Cartas de qualquer lado menos ela. E se a carta não pode ser destruída o poder dela falha.
- **C19. Shirahoshi:** o Rei dos Mares entra em qual local, neste ou aleatório? Neste
- **C20. Mansherry:** a carta destruída volta para o mesmo local? Vale para tokens? Volta uma vez só? Volta para o mesmo local, vale para tokens e sem limite de voltas.
- **C21. Cavendish:** o +4 do quinto turno é permanente até o fim? Sim
- **C22. Cracker:** cria um Soldado Biscoito a cada fim de turno, de que lado? E se o local estiver
  cheio? Cria apenas do lado dele e se estiver cheio não cria.
- **C23. Carrot e Garp:** contam cartas dos dois jogadores? Sim
- **C24. Shiryu e Impel Down:** "todo turno" começa no turno em que a carta foi jogada? Sim.
- **C25. Vegapunk:** no app, o jogador escolhe o alvo na hora da revelação. Ok parar a revelação
  para ele escolher? Sim (se jogar o Bon Clay pode ver a mão do oponente para escolher)
- **C26. Wano:** "+3 de energia neste turno" vale só no turno em que o local é revelado? Sim
- **C27. Thriller Bark:** "a primeira carta que você jogar aqui": a primeira de cada jogador na
  partida inteira? Sim
- **C28. Marineford:** a carta colocada é aleatória do deck? Paga custo? Dispara Ao Revelar? É aleatória, não paga custo e dispara Ao Revelar.
- **C29. Laugh Tale:** +4 em cada um dos outros dois locais? Sim
- **C30. Dressrosa e Sugar:** "se torna um boneco" troca a carta por um Boneco 1/1 e ela perde a
  habilidade? Sim
- **C31. Amazon Lily:** "efeito anulado" inclui Constantes e Ao Revelar? Sim
- **C32. Zou:** "todo turno" é no fim de cada turno? Ao trocar de lugar, as cartas vão junto? Troca no começo de cada turno e as cartas não vão junto.

## D. Seguimento das respostas

- **D1. Franky (C1):** "+6 no total" é o Poder do Franky (4) + 2? Se o Franky estiver com o Poder
  alterado (ex.: 7 por algum bônus), a carta ganha 7 + 2 = 9, ou sempre +6? Poder do Franky +2.
- **D2. Law (C8):** cada carta revelada é movida para onde: um local aleatório com espaço? Vale para
  as cartas dos dois jogadores? E o próprio Law, quando é revelado, também se move? Sim, sim e não
- **D3. Big Mom (C9):** com 2 locais, como fica a vitória? Quem vencer os 2 ganha; 1 a 1 ou empates
  vão para a soma total do Poder. É isso? Sim
- **D4. Zou (B9/C32):** Zou troca de lugar com qual local, um aleatório? Como as cartas não vão
  junto, quem estava embaixo do Zou passa a estar no outro local (e passa a sofrer o efeito dele)? Sim e sim
- **D5. Kuma (B11):** qual é o texto novo? Até lá ele fica como está no CSV. Ainda não tenho, aceito sugestão.
- **D6. Desistência (B8):** quem desiste perde a partida e isso conta no histórico como derrota? Sim

## E. Combinações de cartas (para o motor)

Aparecem quando duas regras se encontram. Enquanto não houver resposta, essas cartas ficam por último
na Fase 1.

- **E1. Brook ou Blueno com Mansherry:** se o Brook for destruído com a Mansherry em campo, os dois
  efeitos acontecem (volta com o dobro e mais +2)? Em que ordem? O Blueno, que "se move em vez de ser
  destruído", dispara a Mansherry?
- **E2. Big Mom e "à direita":** se a Big Mom remover o local do meio, o Jinbe ou o Kid que estão no
  local da esquerda passam a afetar o local da direita, que agora é o vizinho? E o Zou continua
  trocando de lugar com os 2 locais que sobraram?
- **E3. "Define o Poder" e bônus depois:** Pudding (vira 0), Calm Belt (vira 1), Hina (vira 0) e Amazon
  Lily (vira 2). Se depois a carta ganhar +2 (Oden, Baratie, Jaguar), ela fica com 2, 3 ou 4? E os
  efeitos Constantes que já existiam (Caesar −1, Baratie +1) continuam somando por cima?
- **E4. Loguetown dobrando efeitos fortes:** a Big Mom em Loguetown remove 2 locais (sobra 1)? O Bon
  Clay descarta 2 cartas e vira cópia de qual? O Roger embaralha 2 One Piece?
- **E5. Teach e Arlong Park anulam Constantes:** isso inclui o Constante do Vegapunk, do Law e da
  Robin que estejam ali? E o efeito do próprio Teach continua valendo (ele também é Constante)?
- **E6. Magellan e cartas com Poder 0 ou menos:** Mini Buggy (−1), Areia (0), Rumble Ball e One Piece
  (0) no local do Magellan são destruídos no fim do turno, inclusive no mesmo turno em que entraram?
- **E7. Fujitora em cartas de custo 0:** Rumble Ball e One Piece viram 0/0; Alvida (0/3) vira 3 de
  custo e 0 de Poder. É isso?
- **E8. "Quem está vencendo" (prioridade de revelação):** é quem vence mais locais? Se empatar em
  locais, vale a soma do Poder antes de sortear?
- **E9. Cartas do Smoker:** ficam viradas para baixo no local (ocupam espaço e o oponente vê que tem
  carta ali, mas não qual)? Elas recebem efeitos de outras cartas antes de serem reveladas?
- **E10. O que é "jogar uma carta":** para Garp, Hina, Rob Lucci, Shiryu e Thriller Bark, conta só a
  carta vinda da mão? Ou também as criadas (Areia, Mini Buggy, Soldado Biscoito) e as colocadas pela
  Marineford?
- **E11. Carta que volta para a mão (Nami):** perde todos os bônus e reduções e volta ao Poder base,
  só com o +1 de custo?

## F. Decisões provisórias do motor

O texto das cartas não decide estes casos. Fiz como está abaixo para o motor funcionar; cada item é
uma linha de código, fácil de trocar. Confirme ou corrija.

- **F1. Oden** ("duas cartas aleatórias suas"): não inclui o próprio Oden.
- **F2. Magellan** ("todas as cartas aqui"): não inclui o próprio Magellan (senão ele, com Poder 1,
  se destruiria no primeiro turno). Afeta os dois lados.
- **F3. Marco:** as cartas invocadas voltam ao campo **sem** disparar o Ao Revelar.
- **F4. Thriller Bark:** a primeira carta é revelada (o Ao Revelar acontece) e depois é destruída.
- **F5. Yamato:** conta só as cartas do oponente já reveladas no local.
- **F6. Mansherry:** a carta volta sem os bônus e reduções que tinha, e ganha +2.
- **F7. Big Mom:** as cartas do local removido são destruídas mesmo com Bartolomeo ou Jozu.
- **F8. Zou:** começa a trocar de lugar no turno seguinte ao que apareceu.
- **F9. Sunny, Dragon e Law:** "mover" sempre leva para **outro** local com espaço; se não houver
  espaço em nenhum, a carta fica.
- **F10. Brook com Mansherry (E1):** por enquanto só o Brook volta (com o dobro); a Mansherry não age.
- **F11. Prioridade (E8):** quem vence mais locais; empate em locais → maior soma de Poder; empate →
  sorteio.
- **F12. "Jogar" (E10):** só conta carta vinda da mão. As criadas e as colocadas pela Marineford não
  contam para Garp, Hina, Rob Lucci, Shiryu, Thriller Bark, Calm Belt e Amazon Lily.
- **F13. Define o Poder (E3):** "vira 0/1/2" substitui o Poder acumulado até ali; bônus permanentes
  que vierem depois somam por cima, e os Constantes (Caesar, Baratie…) continuam valendo.
- **F14. Cavendish:** ganha +4 se estiver em campo no 5º turno ou for jogado nele; jogado no 6º ou no
  7º, não ganha.
