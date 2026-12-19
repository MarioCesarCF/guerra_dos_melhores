# Briefing — Guerra dos Melhores

Versão online (PWA, celular, 1x1 por código de sala) do jogo de cartas físico criado em família.
Jogabilidade baseada no Marvel Snap, tema One Piece. ~10 jogadores, ~300 cartas (contando locais).

Fontes de verdade: `docs/regras.md`, `docs/cartas.csv`, `assets/originais/`.

## Pedido inicial (antes de qualquer código)

1. Ler regras e cartas e perguntar tudo o que estiver ambíguo ou incompleto. Não inventar regras.
2. Escrever `PLANO.md`: arquitetura, modelo de dados, fases (com critério de "pronto") e riscos.
3. Classificar as habilidades por tipo (ao revelar, contínua, ao ser destruída, efeito de local…) e
   listar as que precisam de lógica especial.
4. Esperar aprovação antes da Fase 0. Depois: uma fase por vez, um commit por etapa, mostrar o
   resultado ao fim de cada fase.

## Restrições

- **Custo zero.** Só planos gratuitos (nada de Cloud Functions / plano Blaze).
- **Não mexer no equilíbrio.** Custos, poderes e habilidades exatamente como no CSV.
- **Mobile-first, retrato**, toque e arrastar para jogar. Celular médio, 4G.
- Interface em português.

## Stack sugerida (aceita alternativas justificadas)

- Vite + TypeScript + React (ou Preact)
- `vite-plugin-pwa`
- Firebase Realtime Database + Anonymous Auth (jogador só escolhe apelido)
- GitHub Pages com deploy por GitHub Actions a cada push na `main`; fácil trocar para Cloudflare Pages
- Vitest para o motor
- `sharp` (script Node) para imagens

## Arquitetura

**Motor de regras**
- TypeScript puro, sem React/Firebase, determinístico: `estado + ação → novo estado`, RNG com seed.
- Habilidades em código, registradas pelo id da carta, com ganchos (ao revelar, contínua,
  início/fim de turno, ao ser destruída, efeitos de local etc.).
- Testes unitários das regras básicas e de cada habilidade especial.
- Modo offline "dois jogadores no mesmo celular" antes do online.

**Partida online**
- Código de sala de 6 caracteres, sem ambíguos (0/O, 1/I/L).
- Turnos simultâneos: cada jogador registra jogadas pendentes e confirma "fim de turno"; com os dois
  confirmados, o **host** roda o motor e grava o novo estado; o outro só aplica.
- Não precisa ser à prova de trapaça, mas Security Rules: só os dois jogadores leem/escrevem a sala.
- Reconexão: tela bloqueada ou queda de rede volta para a mesma partida.
- Limpeza sem servidor: apagar a sala ao fim da partida; apagar salas com mais de 24 h sempre que
  alguém cria sala nova.

**Imagens**
- Script converte `assets/originais/` em WebP: cartas ~500×700 e ~200×280; locais com proporção
  própria, definida pelas artes reais.
- Só a ilustração vira imagem; nome, custo, poder e habilidade vêm do CSV, desenhados pelo app.
- Service worker baixa miniaturas na instalação; grandes sob demanda, com cache.
- Meta: ~25 MB no total.

**Dados das cartas**
- CSV → JSON tipado no build, com validação: carta sem imagem, id duplicado, habilidade sem
  implementação.

**Decks**
- Montagem no app, com as regras de tamanho/restrição de `docs/regras.md`. Salvos no celular
  (IndexedDB ou localStorage).

**Histórico e torneios**
- Toda partida encerrada grava registro: data, jogadores, decks, resultado, pontos.
- Eventos temporários: nome, início/fim, participantes, formato (pontos corridos ou mata-mata).
  Ranking calculado no cliente.
- Telas: histórico, perfil (vitórias/derrotas), página do evento com ranking.

**Editor de cartas (fase final)**
- Página para criar carta: campos, envio da arte, pré-visualização. Exporta a linha do CSV e a
  imagem para commit manual.

## Fases sugeridas (podem ser reorganizadas; motor testado antes do online)

0. Esqueleto, PWA instalável, deploy automático ("hello world" no celular)
1. Motor de regras + testes, sem interface
2. Interface da partida no modo local
3. Multiplayer online com salas e código
4. Pipeline de imagens + cache offline
5. Montagem de decks
6. Histórico e eventos/torneios
7. Editor de cartas

## Formato do `docs/cartas.csv`

```
id,nome,tipo,custo,poder,habilidade,imagem
luffy,Monkey D. Luffy,personagem,4,6,"Ao revelar: +2 de poder para cada outra carta sua aqui.",luffy.jpg
marineford,Marineford,local,,,"Cartas de custo 1 não podem ser jogadas aqui.",marineford.jpg
```

(Exemplos só de formato.)
