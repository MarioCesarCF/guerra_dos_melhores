type Props = {
  nome: string
  depois: 'planejando' | 'escolhendo'
  onContinuar: () => void
  /** quem acabou de confirmar pode voltar atrás */
  desfazer?: { nome: string; onClick: () => void }
}

/** Tela em branco entre as trocas: não mostra nada da partida. */
export function Privacidade({ nome, depois, onContinuar, desfazer }: Props) {
  return (
    <main className="privacidade">
      <p className="pequeno">{depois === 'escolhendo' ? 'Uma carta pede uma escolha' : 'Troca de jogador'}</p>
      <h1>Passe o celular para {nome}</h1>
      <p>O outro jogador não deve olhar a tela.</p>
      <button className="primario grande" onClick={onContinuar}>Sou {nome}</button>
      {desfazer && <button onClick={desfazer.onClick}>{desfazer.nome}: desfazer confirmação</button>}
    </main>
  )
}
