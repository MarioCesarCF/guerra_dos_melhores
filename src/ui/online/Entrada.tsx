import { useState } from 'react'
import { cartasDo, deckSorteado } from '../../dados/decks'
import { lerPerfil, salvarPerfil } from '../../online/armazenamento'
import { lerCodigo, TAMANHO_CODIGO } from '../../online/codigo'
import type { Conexao } from '../../online/firebase'
import { criarSala, entrarNaSala, ErroDeSala } from '../../online/salas'
import { ConfigJogador } from '../ConfigJogador'

type Props = {
  conexao: Conexao | null
  convite: string | null
  onSala: (codigo: string) => void
  onVoltar: () => void
}

export function Entrada({ conexao, convite, onSala, onVoltar }: Props) {
  const [perfil, setPerfil] = useState(() => lerPerfil() ?? { apelido: '', verso: 'merry' as const })
  const [deck, setDeck] = useState(deckSorteado)
  const [codigo, setCodigo] = useState(convite ?? '')
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const valido = lerCodigo(codigo)
  const pode = !!conexao && !ocupado

  const fazer = async (f: (c: Conexao, p: typeof perfil) => Promise<string>) => {
    const apelido = perfil.apelido.trim()
    if (!apelido) return setErro('Escreva o seu apelido.')
    if (!conexao) return
    const meu = { apelido, verso: perfil.verso }
    salvarPerfil(meu)
    setErro(null)
    setOcupado(true)
    try {
      onSala(await f(conexao, meu))
    } catch (err) {
      setErro(err instanceof ErroDeSala ? err.message : 'Não deu certo. Confira a internet e tente de novo.')
      setOcupado(false)
    }
  }
  const criar = () => fazer((c, p) => criarSala(c, p, cartasDo(deck), __VERSAO_MOTOR__))
  const entrar = () =>
    valido &&
    fazer(async (c, p) => {
      await entrarNaSala(c, valido, p, cartasDo(deck), __VERSAO_MOTOR__)
      return valido
    })

  const entrarComCodigo = (
    <section className="config">
      <h2>{convite ? 'Você foi convidado' : 'Entrar com código'}</h2>
      <input
        className="codigo-campo" aria-label="Código da sala" placeholder="CÓDIGO" value={codigo}
        autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={TAMANHO_CODIGO + 2}
        onChange={(ev) => setCodigo(ev.target.value.toUpperCase())}
      />
      <button className={convite ? 'primario' : ''} disabled={!pode || !valido} onClick={entrar}>Entrar na sala</button>
    </section>
  )

  return (
    <main className="menu">
      <h1>Jogar online</h1>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {convite && entrarComCodigo}
      <ConfigJogador
        titulo="Você" rotuloNome="Seu apelido"
        nome={perfil.apelido} onNome={(apelido) => setPerfil({ ...perfil, apelido })}
        verso={perfil.verso} onVerso={(verso) => setPerfil({ ...perfil, verso })}
        deck={deck} onDeck={setDeck}
      />
      <button className={convite ? '' : 'primario grande'} disabled={!pode} onClick={criar}>
        {ocupado ? 'Aguarde…' : conexao ? 'Criar sala' : 'Conectando…'}
      </button>
      {!convite && entrarComCodigo}
      <button onClick={onVoltar}>Voltar</button>
    </main>
  )
}
