import { useState } from 'react'
import { avisar } from '../../componentes/Aviso'
import { CantidadAlimento } from '../../componentes/CantidadAlimento'
import { BOTON_PRINCIPAL as botonPrincipal } from '../../componentes/estilos'
import { Icono } from '../../componentes/Icono'
import { nombreVisible } from '../../datos/alimentos'
import type { Catalogo } from '../../datos/catalogo'
import { borrarComidaGuardada, guardarComidaEditada, restaurarComidaGuardada } from '../../db/diario'
import type { Alimento, ComidaGuardada, ItemComida, Receta } from '../../logica/tipos'
import { describirCantidad } from '../../logica/unidades'
import { BuscarAlimento } from '../alacena/BuscarAlimento'
import { Contador } from '../recetas/CocineEsto'

const campo = 'h-12 rounded-2xl bg-pista px-4 text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-limon'

/** Editar una comida guardada: nombre, cantidades, quitar o sumar cosas, o borrarla. */
export function EditorGuardada({
  inicial,
  catalogo,
  recetas,
  alTerminar,
}: {
  inicial: ComidaGuardada
  catalogo: Catalogo
  recetas: Map<string, Receta>
  alTerminar: () => void
}) {
  const [nombre, setNombre] = useState(inicial.nombre)
  const [items, setItems] = useState<ItemComida[]>(inicial.items)
  const [buscando, setBuscando] = useState(false)
  const [cantidadDe, setCantidadDe] = useState<{ alimento: Alimento; indice: number | null } | null>(null)
  const valido = nombre.trim() !== '' && items.length > 0

  if (buscando) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold">Agregar a "{nombre || inicial.nombre}"</p>
        <BuscarAlimento
          catalogo={catalogo}
          alElegir={(a) => {
            setBuscando(false)
            setCantidadDe({ alimento: a, indice: null })
          }}
        />
        <button type="button" onClick={() => setBuscando(false)} className="h-11 font-bold text-tinta-suave">
          Volver
        </button>
      </div>
    )
  }

  if (cantidadDe) {
    const previo = cantidadDe.indice !== null ? items[cantidadDe.indice] : undefined
    return (
      <CantidadAlimento
        alimento={cantidadDe.alimento}
        gramosIniciales={previo?.tipo === 'alimento' ? previo.gramos : undefined}
        etiqueta="¿Cuánto?"
        textoAgregar="Agregar"
        textoVolver="Volver"
        alGuardar={(gramos) => {
          const nuevo: ItemComida = { tipo: 'alimento', alimentoId: cantidadDe.alimento.id, gramos }
          setItems((l) => (cantidadDe.indice === null ? [...l, nuevo] : l.map((x, k) => (k === cantidadDe.indice ? nuevo : x))))
          setCantidadDe(null)
        }}
        alQuitar={
          cantidadDe.indice !== null
            ? () => {
                setItems((l) => l.filter((_, k) => k !== cantidadDe.indice))
                setCantidadDe(null)
              }
            : undefined
        }
        alVolver={() => setCantidadDe(null)}
      />
    )
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!valido) return
        await guardarComidaEditada({ ...inicial, nombre: nombre.trim(), items })
        alTerminar()
        avisar(`Guardaste "${nombre.trim()}"`)
      }}
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold">Nombre</span>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} />
      </label>

      <section className="flex flex-col gap-2">
        <p className="text-sm font-bold">Lo que lleva</p>
        <ul className="flex flex-col rounded-[22px] bg-tarjeta py-1">
          {items.map((it, k) => {
            if (it.tipo === 'receta') {
              const r = recetas.get(it.recetaId)
              return (
                <li key={k} className="flex items-center gap-2 py-1.5 pr-2 pl-4">
                  <span className="min-w-0 flex-1 font-bold">{r?.nombre ?? 'Receta borrada'}</span>
                  <Contador valor={it.porciones} alCambiar={(n) => setItems((l) => l.map((x, j) => (j === k ? { ...it, porciones: n } : x)))} />
                  <button
                    type="button"
                    onClick={() => setItems((l) => l.filter((_, j) => j !== k))}
                    aria-label={`Quitar ${r?.nombre ?? 'receta'}`}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full text-tinta-suave"
                  >
                    <Icono nombre="cerrar" tam={18} />
                  </button>
                </li>
              )
            }
            const a = catalogo.porId.get(it.alimentoId)
            return (
              <li key={k}>
                <button
                  type="button"
                  disabled={!a}
                  onClick={() => a && setCantidadDe({ alimento: a, indice: k })}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{a ? nombreVisible(a) : 'Alimento borrado'}</span>
                    <span className="block text-[13px] text-tinta-suave">{a ? describirCantidad(it.gramos, a.porciones, a.liquido) : `${Math.round(it.gramos)} g`}</span>
                  </span>
                  <Icono nombre="lapiz" tam={18} className="text-tinta-suave" />
                </button>
              </li>
            )
          })}
        </ul>
        <button
          type="button"
          onClick={() => setBuscando(true)}
          className="flex min-h-11 items-center gap-2 self-start rounded-full bg-pista px-4 text-sm font-bold"
        >
          <Icono nombre="agregar" tam={18} /> Agregar alimento
        </button>
      </section>

      <button type="submit" disabled={!valido} className={botonPrincipal}>
        Guardar cambios
      </button>
      {!valido && <p className="-mt-3 text-center text-xs text-tinta-suave">Ponle un nombre y deja al menos una cosa.</p>}
      <button
        type="button"
        onClick={async () => {
          await borrarComidaGuardada(inicial.id)
          alTerminar()
          avisar(`Borraste "${inicial.nombre}"`, () => restaurarComidaGuardada(inicial))
        }}
        className="flex h-12 items-center justify-center gap-2 rounded-full font-bold text-chili dark:text-rosa-claro"
      >
        <Icono nombre="basura" tam={20} /> Borrar comida guardada
      </button>
    </form>
  )
}
