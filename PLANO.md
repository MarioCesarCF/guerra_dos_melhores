# PLANO — Guerra dos Melhores

Versão online do jogo de cartas da família: PWA para celular, partidas 1x1 por código de sala.
Fontes de verdade: [`docs/regras.md`](docs/regras.md), [`docs/cartas.csv`](docs/cartas.csv),
[`docs/artes.csv`](docs/artes.csv). Requisitos completos em [`docs/briefing.md`](docs/briefing.md).

Números de hoje: 74 personagens (o pool do deck), 12 tokens, 21 locais (20 sorteáveis + Ruínas),
4 versos, 118 artes. O briefing falava em ~300 cartas contando repetições impressas; distintas são 107.

## 1. Decisões de stack

| Peça | Escolha | Por quê |
|---|---|---|
| Build | Vite + TypeScript | Rápido, padrão, PWA por plugin |
| UI | React 19 | O mais conhecido; ~45 KB gz cabe bem no 4G. Preact economizaria ~35 KB, mas não compensa a compatibilidade |
| PWA | `vite-plugin-pwa` (Workbox) | Manifesto, instalação e precache das artes |
| Arrastar | Pointer Events próprios | Sem biblioteca; toque e mouse iguais |
| Online | Firebase Realtime Database + Anonymous Auth | Plano Spark gratuito, tempo real, sem servidor |
| Testes | Vitest | Mesmo toolchain do Vite |
| Imagens | Script Node com `sharp` | PNG → WebP, giro dos locais |
| Deploy | GitHub Actions → GitHub Pages, repositório público (decidido) | Gratuito, deploy a cada push na `main`; troca para Cloudflare Pages fica fácil |

Sem Cloud Functions: toda a lógica roda no cliente. No online, os dois celulares executam o motor com as
mesmas ações (decidido em `planos/fase-3-online.md`, Q1; antes era só o host).

## 2. Estrutura do repositório

```
src/
  motor/          TS puro: tipos, estado, ações, RNG, resolução, habilidades/
    habilidades/  um arquivo por grupo (personagens, tokens, locais), registro por id
  dados/          cartas.json gerado + tipos
  ui/             React: telas, componentes de carta/local/mão, arrastar
  online/         Firebase: salas, sincronização, reconexão, limpeza
  armazenamento/  decks e preferências (localStorage)
scripts/
  cartas.ts       CSV → src/dados/cartas.json, com validação
  imagens.ts      assets/originais/artes-id → public/img/*.webp
tests/            Vitest (motor)
```

## 3. Motor de regras

**Contrato.** `aplicar(estado, acao) → estado` puro e determinístico. Todo sorteio usa o RNG do
estado (seed + contador, ex. mulberry32), nunca `Math.random`. Com a mesma seed e as mesmas ações, o
resultado é idêntico no host, no convidado e nos testes.

**Fases de um turno.**

1. *Início do turno:* turno + 1, energia = número do turno (Wano soma +3 no turno em que é revelado,
   Enel soma +2 no turno seguinte), cada jogador compra 1 (se houver deck), revela o local do turno
   (turnos 1–3), efeitos de início (Zou troca de posição).
2. *Planejamento (simultâneo):* cada jogador monta a lista de jogadas pendentes (carta → local;
   Koby → mover) e confirma. Validação: energia, espaço (4, Coliseu 1), bloqueios (Robin, Sengoku,
   Alabasta após o 4º turno, Vivi pode sempre ir em Alabasta).
3. *Revelação:* quem lidera revela primeiro (empate → RNG), todas as cartas dele na ordem em que
   jogou, depois o outro. Cada revelação dispara os ganchos, e uma escolha pendente pausa tudo
   (ver "Escolhas" abaixo).
4. *Fim do turno:* ganchos de fim de turno (Baby 5, Cracker, Magellan, Impel Down, Shiryu, locais com
   "no final do Nº turno"), depois checa se a partida acabou (6 turnos, ou 7 com Roger).
5. *Fim da partida:* revela as cartas ocultas do Smoker (com Ao Revelar), calcula vencedor pelas
   regras de desempate (inclusive com 2 locais após Big Mom).

**Poder calculado, não guardado.** Cada carta tem `poderBase` e uma lista de modificadores
permanentes (`{origem, valor, tipo: soma|define, ehReducao}`). Os efeitos Constantes não são
gravados: o poder exibido é recalculado a cada leitura a partir da mesa. Isso resolve de graça
"quando o Caesar sai, o -1 some", e deixa Rayleigh/Jozu/Kuma filtrarem reduções (`ehReducao`), de
cartas e de locais, como pede `regras.md`.

**Ganchos.** Cada habilidade se registra pelo id:

```ts
registrar('baby-5', { constante: { fimDoTurno(ctx) { … } } })
registrar('brook', { aoSerDestruida(ctx) { … } })
```

Ganchos previstos: `aoRevelar`, `constante.poder`, `constante.custo`, `constante.podeEntrar`,
`constante.anulaEfeitos`, `inicioDoTurno`, `fimDoTurno`, `aoJogarCarta` (qualquer carta),
`aoMoverPara`, `antesDeSerDestruida` (pode substituir: Blueno), `aoSerDestruida`, `fimDaPartida`.
Locais usam os mesmos ganchos.

**Escolhas.** Quando uma habilidade precisa de decisão do jogador (Sabo; qualquer alvo aleatório com
Vegapunk em campo), o motor devolve o estado com `aguardando = {jogador, tipo, opcoes}` e para. A ação
`escolher` retoma. No modo local, a tela passa o celular; online, o jogador da escolha grava a
resposta e os dois celulares continuam.

**Eventos para animação.** Cada passo gera eventos (`revelou`, `moveu`, `destruiu`, `poder+3`…) que a
UI usa para animar em sequência, sem reprocessar regras.

**Validação no build.** `scripts/cartas.ts` falha se: id duplicado, imagem sem arquivo, carta com
habilidade sem implementação registrada, implementação para id inexistente, categoria inconsistente
com o prefixo do texto.

## 4. Classificação das habilidades

Legenda: ✱ = precisa de lógica especial (estado extra, pausa, interação com outras regras).

**Ao Revelar: Poder e alvos** (simples, só RNG e modificadores)
Sanji, Boa Hancock, Zoro, Usopp, Rob Lucci, Akainu, Yamato, Oden, Katakuri, Capitão Shu,
Pudding, Jaguar D. Saul, Wapol, Rebeca, Moria.

**Ao Revelar: mão, deck e energia**
Ace (compra e reduz custo), Aokiji e Nami (custo na mão, teto 6), Enel ✱ (energia no turno
seguinte), Kizaru (topo do deck do oponente), Chopper (embaralha Rumble Ball), Arlong (Homens Peixe
na mão do oponente), Roger ✱ (embaralha One Piece, partida de 7 turnos), Sabo ✱ (escolha do
jogador).

**Ao Revelar: criar cartas no campo**
Crocodile (Areia nos dois lados), Kaido, Buggy (Mini Buggy do lado do oponente), Shirahoshi,
Sentomaru, Marco ✱ (só descartadas, não destruídas; precisa da pilha separar a origem).

**Ao Revelar: mover, roubar, transformar** — todos ✱
Sunny, Dragon (mover para locais com espaço), Doflamingo (troca de dono), Franky (fusão: some e
transfere Poder atual + 2), Fujitora (troca custo ↔ Poder), Sugar (vira Boneco), Bon Clay (vira
cópia e é "jogada" de novo, disparando o Ao Revelar copiado), Rumble Ball (transforma o Chopper do
dono em qualquer local), Big Mom (remove um local da partida), Kuma (limpa reduções existentes),
Hina (efeito adiado na próxima carta do oponente ali), Sengoku (bloqueio no próximo turno).

**Constante: Poder** (recalculado)
Luffy, Jinbe ✱ e Kid ✱ (local à direita da mesa), Caesar, Shanks, Newgate, Ryokugyu, Mihawk, Foxy
(cartas sem habilidade), Crocus.

**Constante: proteção e regras** — todos ✱
Bartolomeo e Jozu (não podem ser destruídas), Rayleigh e Jozu (sem reduções), Vivi (custo e exceção
de Alabasta), Robin (nada entra no local), Teach (anula Ao Revelar e Constante no local), Law
(move cada carta revelada), Baby 5 (destruição no fim do turno), Vegapunk (transforma sorteios em
escolhas).

**Condicionais / gatilhos**
Brook ✱ e Mansherry ✱ (voltam ao jogo sem limite), Ivankov (ao ser destruído), Blueno ✱
(substitui a destruição), Garp (cada carta do oponente), Carrot (cada carta que chega ao local),
Shiryu e Cavendish (por turno), Cracker e Magellan (fim do turno), Koby ✱ (movimento escondido no
planejamento), Smoker ✱ (cartas ocultas que não contam Poder até o fim), One Piece ✱ (+10 nos
outros locais com Roger).

**Locais**
- *Ao aparecer:* Wano (energia), Ilha dos Homens-Peixe, Little Garden (Gigante com arte sorteada).
- *Fim de turno específico:* Enies Lobby, Marineford ✱ (carta do deck, grátis, com Ao Revelar),
  Onigashima ✱ (vira Ruínas, continua contando), Dressrosa.
- *Poder contínuo:* Baratie, Punk Hazard, Impel Down (acumula por turno).
- *Regras de jogada:* Skypiea (custo), Alabasta, Coliseu (capacidade 1), Thriller Bark ✱ (primeira
  carta de cada jogador), Calm Belt e Amazon Lily ✱ (definem Poder ao jogar; Amazon Lily anula).
- *Meta-regras* ✱: Arlong Park (sem Constantes), Loguetown (Ao Revelar duas vezes), Laugh Tale.
- *Posição:* Zou ✱ (troca de posição no início do turno, cartas ficam).
- Ruínas: sem efeito.

**Sem habilidade:** Alvida, Oars e os tokens Monster Point, Areia, Homem Peixe, Pirata Bestial,
Mini Buggy, Boneco, Gigante, Rei dos Mares, Pacifista, Soldado Biscoito.

### Interações que ainda não têm regra

Aparecem ao combinar cartas. Na Fase 1 eu levo para o `duvidas.md` em vez de decidir sozinho:

1. Brook ou Blueno destruídos com Mansherry em campo: os dois efeitos acontecem? Em que ordem?
2. Big Mom remove o local do meio ou da ponta: "à direita" (Jinbe, Kid) passa a olhar o local
   seguinte que sobrou? E o Zou troca posição com o Big Mom já tendo removido um local?
3. Ordem entre "define Poder" (Pudding 0, Calm Belt 1, Hina 0) e bônus posteriores: um +2 depois
   da Pudding deixa a carta com 2?
4. Loguetown + Bon Clay, Loguetown + Big Mom: dobra tudo, inclusive remover dois locais?
5. Teach e Arlong Park anulam também o Constante do Vegapunk, do Law e do Robin que estão ali?
6. Magellan com Mini Buggy (−1) ou Areia (0): destrói no fim do turno, mesmo carta recém-criada?
7. Fujitora em token com custo 0 (Rumble Ball, One Piece): vira 0/0?

## 5. Modelo de dados

**Carta (do CSV → JSON)**

```ts
type Carta = { id; nome; tipo: 'personagem'|'token'|'local'; categoria; custo; poder;
               habilidade; frase; imagens: string[] }
```

**Estado da partida**

```ts
type Estado = {
  seed; rngPasso; turno; turnoFinal: 6|7; fase; prioridade: 0|1;
  jogadores: [Jogador, Jogador];  // deck, mão, descarte (com origem: descartada|destruída), energia
  locais: Local[];                 // id, revelado, posição (Zou), removido (Big Mom), ruínas
  campo: CartaEmJogo[];            // uid, cartaId, dono, local, ordem, modificadores, oculta (Smoker)
  efeitosPendentes;                // Hina, Sengoku, Enel, Thriller Bark (quem já jogou)
  pendentes: [Jogada[], Jogada[]];  // planejamento do turno
  aguardando?: Escolha;
  log: Evento[];
}
```

**Firebase Realtime Database**

```
indice/{codigo}  criadaEm (para a limpeza)
salas/{codigo}   jogadores, presença e, por partida: seed, decks e ações de cada passo
                 (detalhe em planos/fase-3-online.md)
jogadores/{apelidoId}    { apelido, criadoEm }       lista da família
partidas/{id}            { data, jogadores, decks, vencedor, motivo: normal|desistencia, placarLocais }
eventos/{id}             { nome, inicio, fim, formato: pontos-corridos|mata-mata, participantes, partidas[] }
```

- **Security Rules:** só os dois participantes leem a sala, e cada um grava só o que é seu. Qualquer
  autenticado pode apagar uma sala com mais de 24 h (limpeza sem servidor). `partidas` e `eventos`:
  leitura para autenticados, escrita só de registros novos.
- **Código de sala:** 6 caracteres de `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (sem 0/O, 1/I/L), gerado de
  novo se o código já estiver em uso.
- **Informação oculta:** a seed e os decks permitem calcular as duas mãos. A UI nunca mostra o que não
  deve; não é à prova de trapaça, como o briefing aceita.
- **Reconexão:** `uid` anônimo persiste no aparelho; o código da sala fica em localStorage; ao abrir, o
  app volta para a sala e refaz as ações. Se alguém ficar 5 min fora, o outro pode encerrar sem
  resultado.
- **Identidade:** na Fase 3, apelido livre salvo no aparelho. Na Fase 6, o jogador escolhe o apelido numa lista (`jogadores`) ou cria um. O histórico usa o
  apelido, não o uid, porque o uid muda de celular.

**Decks:** localStorage, `{ nome, cartas: id[12], verso, artes: {cartaId: imagem} }`.

## 6. Imagens

As artes do Canva têm ~192×261 (locais ~422×189). Por isso muda o que o briefing previa:

- Um só tamanho por arte, na resolução de origem, em WebP qualidade ~80: ~15 KB cada, ~2 MB no
  total. Tudo vai no precache: o jogo funciona offline depois da primeira abertura.
- A carta grande (detalhe) mostra a mesma imagem ampliada até ~1,5×; acima disso fica borrada. Se
  chegarem artes maiores em `artes-id/`, o script gera também a versão grande, sem mudar o código.
- Locais giram conforme `docs/artes.csv` e são exibidos como faixa sobre cada coluna.
- Moldura, nome, custo (círculo azul), Poder (círculo vermelho) e texto são desenhados pelo app em
  CSS, a partir do CSV.

## 7. Fases

Cada fase termina com o resultado mostrado a você antes de começar a seguinte. Um commit por etapa,
conferindo antes a conta pessoal (`mc.fialho@hotmail.com` / `MarioCesarCF`).

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto** | Vite + React + TS, lint, Vitest, `vite-plugin-pwa`, Action de deploy, `npm run cartas` gerando o JSON | Abrir a URL no celular, instalar na tela inicial e ver "Guerra dos Melhores" com a contagem de cartas lida do CSV; CI verde |
| **1. Motor** | Estado, turnos, energia, compra, revelação, vitória e desempates, todas as 107 habilidades, escolhas pausadas | `npm test` verde, com teste para cada regra de `regras.md` e para cada carta ✱; partida simulada inteira por seed, reproduzível; validador sem "habilidade sem implementação" |
| **2. Partida local** ✅ | Mesa em retrato, mão, arrastar para o local, confirmar turno, troca de jogador com tela de privacidade, animação da revelação, detalhe da carta, fim de partida | Vocês jogam uma partida inteira no mesmo celular sem travar e com o resultado certo; funciona com o celular sem internet |
| **3. Online** | Projeto Firebase, entrar com apelido, criar sala/código, entrar, turnos simultâneos, escolhas remotas, desistência, reconexão, revanche, convite por link, limpeza | Dois celulares em redes diferentes (um no 4G) jogam até o fim; bloquear a tela no meio e voltar continua a partida; a sala some quando os dois saem; Rules bloqueiam um terceiro aparelho |
| **3.5. Animações e sons** | Animação própria por evento do motor (carta desliza ao mover, some ao ser destruída, Poder salta ao mudar, local vira ao aparecer, comemoração no fim); sons de jogar, revelar, destruir, Poder, vitória e derrota; botão de mudo | Cada tipo de evento visível tem animação reconhecível, no modo local e no online; o mudo fica salvo no aparelho; "reduzir movimento" do celular é respeitado; sons funcionam sem internet; "Pular" continua funcionando |
| **3.6. Menu, tutorial e cartas** | Tela inicial estilizada com o tema do jogo; tutorial "Como jogar"; catálogo com a descrição de todas as cartas e locais | Da tela inicial se chega em um toque a jogar online, jogar no mesmo celular, tutorial e cartas; quem nunca jogou termina o tutorial e sabe jogar um turno sem ajuda; as 107 cartas do CSV aparecem no catálogo com arte e texto; tudo funciona sem internet |
| **4. Imagens e cache** | Script `sharp`, giro dos locais, precache | Total ≤ 25 MB (esperado ~3 MB); segunda abertura no modo avião mostra todas as artes; Lighthouse PWA "instalável" |
| **5. Decks** | Montar deck de 12 sem repetidas, filtros por custo/tipo, escolher verso e arte, salvar, escolher deck ao entrar na sala | Criar, editar, apagar e jogar com um deck salvo; deck inválido não pode ser usado |
| **6. Histórico e eventos** | Registro de cada partida (inclusive desistência), perfil com V/D, eventos em pontos corridos ou mata-mata com ranking no cliente | Partidas aparecem no histórico de todos; um evento de teste com 4 jogadores calcula o ranking e a chave certos |
| **7. Editor** | Formulário de carta, envio da arte, pré-visualização, exporta linha do CSV + imagem | Uma carta criada no editor, colada no CSV e commitada, aparece no jogo depois do deploy |

**Fase 2 entregue.** Antecipado da Fase 4: `scripts/imagens.ts` (PNG → WebP, mesma resolução, com o
giro dos locais; ~1,8 MB em `public/img`, gerado no `predev`/`prebuild`). Decks da partida local: sorteio
de 12 personagens; os decks fixos entram em `src/dados/decks.ts` (`DECKS_FIXOS`).

**Fase 3 entregue** (2026-12-22), testada pela família em dois celulares. Detalhes e divergências em
`planos/fase-3-online.md`. Ajustes depois do teste: local oculto não abre mais ao toque, pontuação de
cada jogador do seu lado no online e lista das cartas do deck com onde cada uma está.

**Fase 3.5 entregue** (2026-12-26), testada nos celulares. Depois dela, cada carta e local ganhou um efeito próprio ao
aparecer (`src/ui/assinaturas.ts`), ainda por testar nos celulares.

**Fase 3.5, limites.** Plano em `planos/fase-3.5-animacoes-sons.md`. A animação e o som só reagem aos eventos que o motor já emite; nenhuma regra muda.
Sons e músicas de licença livre ou gerados por código (o repositório é público: nada de áudio nem melodia do anime), leves e
no precache. O celular só libera áudio depois do primeiro toque.

**Fase 3.6 implementada** (2026-12-26), por testar nos celulares. Plano em `planos/fase-3.6-menu-tutorial-cartas.md`. Nenhuma regra nem carta muda.

- *Menu:* a tela inicial passa a ter só o título, os botões principais, som e instalar. A configuração do
  "mesmo celular" (nomes, versos, decks), hoje dentro de `src/ui/Menu.tsx`, vai para uma tela própria.
  "Continuar partida" e "Voltar para a sala" ficam em destaque quando existirem. Visual com as artes que já
  estão no projeto.
- *Tutorial:* partida guiada jogável, com as telas reais: 3 turnos guiados (energia, arrastar, Ao Revelar,
  Constante, locais) e 3 livres contra jogadas prontas. O menu convida na primeira abertura; depois fica o botão
  "Como jogar". O texto sai só de `docs/regras.md`.
- *Cartas:* catálogo dos 74 personagens, 12 cartas criadas e 21 locais, com busca por nome e filtros por
  tipo, categoria e custo. O toque abre o detalhe: arte, custo, Poder, habilidade, frase e cartas que ela cria.
  Tudo lido do `cartas.json`, para o catálogo acompanhar o CSV. A Fase 5 (decks) reaproveita a grade e os filtros.
  O detalhe mostra também "Como funciona", gerado do `regras.md`, e o catálogo abre também durante a partida.

## 8. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Interações entre cartas sem regra escrita (§4) | Motor decide algo que a família não reconhece | Lista no `duvidas.md` antes de codar cada caso; teste com o nome da regra |
| Ordem de efeitos (Constante × Ao Revelar × local) | Bugs sutis e difíceis de reproduzir | Poder recalculado, motor determinístico, teste por seed, log de eventos visível num modo depuração |
| Celular cai no meio da partida | Partida trava | Seed e ações salvas no banco; ao voltar, o app refaz a partida; após 5 min fora, o outro pode encerrar |
| Versões diferentes do app nos dois celulares | Resultados diferentes | Hash do motor e das cartas conferido ao entrar e ao retomar |
| Escolhas pausadas online (Vegapunk, Sabo) | Fluxo travado ou duplicado | Uma única `aguardando` no estado; cada resposta é gravada uma só vez no seu passo |
| Cotas do plano Spark (100 conexões simultâneas, 1 GB, 10 GB/mês) | Nenhum para ~10 jogadores | Só seed, decks e ações; limpeza de salas |
| Artes em baixa resolução | Detalhe da carta borrado | Exibir no tamanho certo; trocar arquivos em `artes-id/` sem mudar código |
| Direitos das artes de One Piece num repositório público (decidido) | Pedido de remoção ou conteúdo visível a estranhos | Uso familiar, sem fins comerciais; se houver problema, migrar para repositório privado + Cloudflare Pages sem mudar o código |
| Arrastar no celular conflitando com rolagem | Jogar carta errada | Pointer Events com limiar e `touch-action: none` só na mão; toque-para-selecionar como alternativa |
| K1. ~~Repositório público ou privado~~ **Decidido: público + GitHub Pages.** Cartas, regras e
   artes ficam visíveis publicamente. O app é servido em `/guerra_dos_melhores/` (base do Vite).
ra qualquer um. Para repositório privado, o Cloudflare
   Pages é gratuito e funciona igual (deploy a cada push). Minha sugestão: **privado + Cloudflare
   Pages**.
2. **Conta Firebase (Fase 3).** Você cria o projeto no console do Firebase com a sua conta Google;
   eu deixo o passo a passo e a configuração pronta para colar.
3. **Kuma.** Escolher o texto (sugestão anterior) ou manter o atual por enquanto.
