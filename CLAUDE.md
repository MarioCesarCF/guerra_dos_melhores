# CLAUDE.md — Guerra dos Melhores

Jogo de cartas (estilo Marvel Snap, tema One Piece) como PWA para celular, 1x1 por código de sala,
para família e amigos.

## Git e GitHub: sempre a conta pessoal

Este repo fica **fora** de `D:/meus_projetos/`, então o `includeIf` global não vale aqui. A
identidade pessoal vem de `include.path = D:/meus_projetos/.gitconfig-pessoal` no `.git/config`.

- Antes de commitar: `git config user.email` tem de ser `mc.fialho@hotmail.com`. Se for o do
  trabalho (`t_mfialho@tenda.com`), pare e avise.
- Antes de push, `gh repo create` ou `gh pr`: `gh auth status` tem de mostrar `MarioCesarCF`
  (`GH_CONFIG_DIR` pessoal no `.claude/settings.json`). Se mostrar `mariocesarcunha`, pare.

## Onde olhar

| Assunto | Onde |
|---|---|
| Briefing / requisitos | `docs/briefing.md` |
| Regras do jogo | `docs/regras.md` |
| Cartas (fonte de verdade) | `docs/cartas.csv` |
| Artes originais | `assets/originais/` |
| Plano geral | `PLANO.md` |
| Planos de tarefa | `planos/<slug>.md` |

## Ao implementar

- Não inventar regra: o que não está em `docs/regras.md`, perguntar.
- Não mexer no equilíbrio: custo, poder e habilidade exatamente como no CSV.
- Motor de regras em TS puro e determinístico (seed), sem React nem Firebase.
- Custo zero: só planos gratuitos.
- Interface em português, mobile-first em retrato.

## Verificação

```bash
npm run lint    # ESLint
npm test        # gera cartas.json e roda o Vitest
npm run test:regras  # Security Rules no emulador do Firebase (precisa de Java 25+)
npm run build   # gera cartas.json, checa tipos e faz o build do PWA
npm run dev     # http://localhost:5173/guerra_dos_melhores/
```

O CI (`.github/workflows/deploy.yml`) roda tudo menos o `dev` e publica no GitHub Pages a cada push
na `main`. `src/dados/cartas.json` é gerado: edite `docs/cartas.csv`.
