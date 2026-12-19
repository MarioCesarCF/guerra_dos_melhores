import { CARTAS } from './dados/cartas'

const conta = (tipo: string) => CARTAS.filter((c) => c.tipo === tipo).length

export function App() {
  return (
    <main className="inicio">
      <img src={`${import.meta.env.BASE_URL}icons/icon-512.png`} alt="" width={240} height={240} />
      <h1>Guerra dos Melhores</h1>
      <ul className="contagem">
        <li>{conta('personagem')} personagens</li>
        <li>{conta('token')} cartas geradas</li>
        <li>{conta('local')} locais</li>
      </ul>
      <p>Em construção.</p>
    </main>
  )
}
