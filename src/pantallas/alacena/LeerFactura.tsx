import { useRef, useState } from 'react'
import { avisar } from '../../componentes/Aviso'
import { CantidadAlimento } from '../../componentes/CantidadAlimento'
import { BOTON_PRINCIPAL } from '../../componentes/estilos'
import { Icono } from '../../componentes/Icono'
import { ErrorLector, leerTextoDeFoto } from '../../componentes/lectorFoto'
import { nombreVisible } from '../../datos/alimentos'
import type { Catalogo } from '../../datos/catalogo'
import { deshacerCompraDeFactura, guardarCompraDeFactura } from '../../db/mercado'
import { elegirAlimento, parsearFactura } from '../../logica/factura'
import { formatearPrecio } from '../../logica/mercado'
import type { Alimento } from '../../logica/tipos'
import { describirCantidad } from '../../logica/unidades'
import { BuscarAlimento } from './BuscarAlimento'

interface Fila {
  original: string
  alimento?: Alimento
  gramos?: number
  precio?: number
  incluir: boolean
}

type Estado =
  | { tipo: 'foto' }
  | { tipo: 'leyendo'; paso: string; progreso: number }
  | { tipo: 'error'; mensaje: string; detalle?: string }
  | { tipo: 'revisar' }

/**
 * Agregar a la alacena desde la foto de una factura: la app lee las líneas, propone el alimento
 * y la cantidad de cada una, y tú revisas antes de guardar. Funciona como "Terminar compra":
 * también recuerda precios y saca de la lista del mercado lo que compraste.
 */
export function LeerFactura({ catalogo, alTerminar }: { catalogo: Catalogo; alTerminar: () => void }) {
  const archivo = useRef<HTMLInputElement>(null)
  const [estado, setEstado] = useState<Estado>({ tipo: 'foto' })
  const [filas, setFilas] = useState<Fila[]>([])
  // Línea que se está corrigiendo (null = una nueva, agregada a mano).
  const [editando, setEditando] = useState<{ indice: number | null; paso: 'buscar' | 'cantidad'; alimento?: Alimento } | null>(null)

  async function leer(foto: File) {
    // Si ya estabas revisando, la nueva foto es otra parte de la misma factura: se suma.
    const sumar = estado.tipo === 'revisar'
    setEstado({ tipo: 'leyendo', paso: 'Preparando la foto…', progreso: 0 })
    try {
      // Las facturas son largas y de letra pequeña: se deja la foto más grande que para una tabla.
      const texto = await leerTextoDeFoto(foto, {
        maxLado: 2400,
        textoLeyendo: 'Leyendo la factura…',
        alProgreso: (paso, progreso) => setEstado({ tipo: 'leyendo', paso, progreso }),
      })
      const lineas = parsearFactura(texto)
      if (lineas.length === 0) {
        if (sumar) {
          setEstado({ tipo: 'revisar' })
          avisar('En esa foto no encontré productos')
          return
        }
        setEstado({ tipo: 'error', mensaje: 'No encontré productos. Prueba con la factura estirada, con buena luz y que llene la foto.' })
        return
      }
      const nuevas = lineas.map((l) => {
          const alimento = elegirAlimento(l.descripcion, catalogo.buscar)
          const gramos = l.gramos ?? (alimento?.porciones[0] ? alimento.porciones[0].gramos * l.unidades : undefined)
          return { original: l.original, alimento, gramos, precio: l.precio, incluir: Boolean(alimento && gramos) }
        })
      setFilas((antes) => (sumar ? [...antes, ...nuevas] : nuevas))
      setEstado({ tipo: 'revisar' })
    } catch (e) {
      setEstado({
        tipo: 'error',
        mensaje:
          e instanceof ErrorLector && e.esDeInternet
            ? 'No se pudo descargar el lector. Revisa tu internet e inténtalo otra vez.'
            : 'No pude leer esta foto. Prueba con otra: de frente, con buena luz y que la factura llene la foto.',
        detalle: e instanceof Error ? e.message : String(e),
      })
    }
  }

  const entrada = (
    <input
      ref={archivo}
      type="file"
      accept="image/*"
      capture="environment"
      className="hidden"
      aria-label="Foto de la factura"
      onChange={(ev) => {
        const f = ev.target.files?.[0]
        ev.target.value = ''
        if (f) void leer(f)
      }}
    />
  )

  // ——— Corregir una línea: elegir el alimento y luego cuánto ———
  if (editando) {
    const fila = editando.indice !== null ? filas[editando.indice] : undefined
    const guardarFila = (cambios: Partial<Fila>) => {
      setFilas((l) =>
        editando.indice === null ? [...l, { original: 'Agregado a mano', incluir: true, ...cambios }] : l.map((f, k) => (k === editando.indice ? { ...f, ...cambios } : f)),
      )
      setEditando(null)
    }
    if (editando.paso === 'buscar' || !editando.alimento) {
      return (
        <div className="flex flex-col gap-3">
          {fila && <p className="rounded-[16px] bg-pista px-3 py-2 text-sm">La factura dice: <strong>{fila.original}</strong></p>}
          <BuscarAlimento catalogo={catalogo} alElegir={(a) => setEditando({ ...editando, paso: 'cantidad', alimento: a })} />
          <button type="button" onClick={() => setEditando(null)} className="h-11 font-bold text-tinta-suave">
            Volver a la factura
          </button>
        </div>
      )
    }
    return (
      <div className="flex flex-col gap-2">
        <CantidadAlimento
          alimento={editando.alimento}
          gramosIniciales={fila?.alimento?.id === editando.alimento.id ? fila.gramos : undefined}
          etiqueta="¿Cuánto compraste?"
          textoAgregar="Listo"
          textoVolver="Volver a la factura"
          alGuardar={(gramos) => guardarFila({ alimento: editando.alimento, gramos, incluir: true })}
          alQuitar={fila ? () => guardarFila({ incluir: false }) : undefined}
          alVolver={() => setEditando(null)}
        />
        <button type="button" onClick={() => setEditando({ ...editando, paso: 'buscar' })} className="h-11 text-sm font-bold underline underline-offset-2">
          No es {nombreVisible(editando.alimento).toLowerCase()}: elegir otro alimento
        </button>
      </div>
    )
  }

  // ——— Revisar lo que leyó ———
  if (estado.tipo === 'revisar') {
    const listas = filas.filter((f) => f.incluir && f.alimento && f.gramos)
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-[20px] bg-mantequilla px-4 py-3 text-sm text-noche">
          Leí {filas.length} {filas.length === 1 ? 'línea' : 'líneas'}. <strong>Revisa cada una</strong>: toca para corregir el alimento o la
          cantidad, y desmarca lo que no es comida.
        </p>
        <ul className="flex flex-col rounded-[22px] bg-tarjeta py-1">
          {filas.map((f, k) => (
            <li key={k} className="flex items-center gap-1 pr-3 pl-1">
              <button
                type="button"
                role="checkbox"
                aria-checked={f.incluir}
                aria-label={`Agregar ${f.alimento ? nombreVisible(f.alimento) : f.original}`}
                onClick={() =>
                  f.alimento && f.gramos
                    ? setFilas((l) => l.map((x, j) => (j === k ? { ...x, incluir: !x.incluir } : x)))
                    : setEditando({ indice: k, paso: 'buscar' })
                }
                className="flex size-11 shrink-0 items-center justify-center"
              >
                <span
                  className={`flex size-7 items-center justify-center rounded-full border-2 ${
                    f.incluir ? 'border-finca bg-finca text-crema dark:border-limon-verde dark:bg-limon-verde dark:text-noche' : 'border-tinta-suave/50'
                  }`}
                >
                  {f.incluir && <Icono nombre="check" tam={15} />}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setEditando({ indice: k, paso: f.alimento ? 'cantidad' : 'buscar', alimento: f.alimento })}
                className={`flex min-w-0 flex-1 items-center gap-2 py-2 text-left ${f.incluir ? '' : 'opacity-60'}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{f.alimento ? nombreVisible(f.alimento) : 'Elegir alimento'}</span>
                  <span className="block truncate text-[13px] text-tinta-suave">
                    {f.alimento && f.gramos ? `${describirCantidad(f.gramos, f.alimento.porciones, f.alimento.liquido)} · ` : ''}
                    {f.original}
                  </span>
                </span>
                {typeof f.precio === 'number' && <span className="shrink-0 text-sm font-bold tabular-nums">{formatearPrecio(f.precio)}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEditando({ indice: null, paso: 'buscar' })}
            className="flex min-h-11 items-center gap-2 rounded-full bg-pista px-4 text-sm font-bold"
          >
            <Icono nombre="agregar" tam={18} /> Faltó algo
          </button>
          <button
            type="button"
            onClick={() => archivo.current?.click()}
            className="flex min-h-11 items-center gap-2 rounded-full bg-pista px-4 text-sm font-bold"
          >
            <Icono nombre="camara" tam={18} /> Otra parte de la factura
          </button>
          {entrada}
        </div>
        <button
          type="button"
          disabled={listas.length === 0}
          onClick={async () => {
            const items = listas.map((f) => ({ alimentoId: (f.alimento as Alimento).id, gramos: f.gramos as number, precio: f.precio }))
            const d = await guardarCompraDeFactura(items)
            alTerminar()
            avisar(items.length === 1 ? 'Agregué 1 cosa a tu alacena' : `Agregué ${items.length} cosas a tu alacena`, () => deshacerCompraDeFactura(d))
          }}
          className={BOTON_PRINCIPAL}
        >
          {listas.length === 1 ? 'Agregar 1 a la alacena' : `Agregar ${listas.length} a la alacena`}
        </button>
        <p className="-mt-2 text-center text-xs text-tinta-suave">
          Los precios se recuerdan para el mercado, y lo que estaba en tu lista sale de ahí.
        </p>
      </div>
    )
  }

  // ——— Tomar la foto ———
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        disabled={estado.tipo === 'leyendo'}
        onClick={() => archivo.current?.click()}
        className={`${BOTON_PRINCIPAL} flex items-center justify-center gap-2`}
      >
        <Icono nombre="camara" tam={20} /> Tomar foto de la factura
      </button>
      {entrada}
      {estado.tipo === 'leyendo' && (
        <div className="flex flex-col gap-1.5" role="status">
          <p className="text-sm font-bold">{estado.paso}</p>
          <div className="h-2 overflow-hidden rounded-full bg-pista">
            <div className="h-full rounded-full bg-limon-verde transition-[width] duration-300" style={{ width: `${Math.round(estado.progreso * 100)}%` }} />
          </div>
        </div>
      )}
      {estado.tipo === 'error' && (
        <div role="alert" className="flex flex-col gap-1">
          <p className="text-sm font-bold">{estado.mensaje}</p>
          {estado.detalle && <p className="text-[11px] break-words text-tinta-suave">Detalle (para Claude): {estado.detalle}</p>}
        </div>
      )}
      <p className="px-1 text-sm text-tinta-suave">
        Estira la factura sobre la mesa, con buena luz y que llene la foto. Si es muy larga, toma una foto por partes. La foto no sale de tu
        celular.
      </p>
    </div>
  )
}
