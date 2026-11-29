import { nombreVisible } from '../datos/alimentos'
import type { Alimento } from '../logica/tipos'
import { formatearGramos, nombrePorcion } from '../logica/unidades'
import { Icono } from './Icono'
import { SelectorCantidad, useSelectorCantidad } from './SelectorCantidad'
import { BOTON_PRINCIPAL } from './estilos'


/**
 * Elegir cuánto de un alimento (para una receta o una comida guardada), con las mismas
 * unidades de toda la app. El texto se arma solo ("2 huevos", "150 g").
 */
export function CantidadAlimento({
  alimento,
  gramosIniciales,
  etiqueta,
  textoAgregar,
  textoVolver,
  alGuardar,
  alQuitar,
  alVolver,
}: {
  alimento: Alimento
  gramosIniciales?: number
  etiqueta: string
  textoAgregar: string
  textoVolver: string
  alGuardar: (gramos: number, texto: string) => void
  alQuitar?: () => void
  alVolver: () => void
}) {
  // Igual que al anotar comida: si es nuevo, empieza en 1 porción ("1 huevo", "1 taza").
  const c = useSelectorCantidad(alimento, gramosIniciales ?? alimento.porciones[0]?.gramos)
  const numero = Number(c.texto.replace(',', '.'))
  const texto = c.porcion && numero > 0 ? nombrePorcion(c.porcion.nombre, numero) : formatearGramos(c.gramos, alimento.liquido)
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (c.gramos > 0) alGuardar(c.gramos, texto)
      }}
    >
      <p className="font-titulo text-xl font-semibold">{nombreVisible(alimento)}</p>
      <SelectorCantidad alimento={alimento} estado={c} etiqueta={etiqueta} />
      <button type="submit" disabled={c.gramos <= 0} className={BOTON_PRINCIPAL}>
        {alQuitar ? 'Guardar' : textoAgregar}
      </button>
      {alQuitar && (
        <button type="button" onClick={alQuitar} className="flex h-12 items-center justify-center gap-2 rounded-full font-bold text-chili dark:text-rosa-claro">
          <Icono nombre="basura" tam={20} /> Quitar
        </button>
      )}
      <button type="button" onClick={alVolver} className="h-11 font-bold text-tinta-suave">
        {textoVolver}
      </button>
    </form>
  )
}
