import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { Icono } from '../../componentes/Icono'
import { nombreVisible } from '../../datos/alimentos'
import type { Catalogo } from '../../datos/catalogo'
import { useAlacena } from '../../db/alacena'
import { guardarAjuste, leerAjuste, useBasicos } from '../../db/ajustes'
import { sugerir } from '../../logica/plato'
import { formatearNumero } from '../../logica/texto'
import type { Alimento, Receta } from '../../logica/tipos'
import { href } from '../../rutas'

const NOMBRE = { fibra: 'fibra', proteina: 'proteína' } as const

/**
 * Una sola idea, sin presión: si en la tarde vas lejos de tu fibra o tu proteína,
 * te propone algo que puedes comer con lo que YA tienes en casa. Se puede cerrar por hoy.
 */
export function SugerenciaHoy({
  fecha,
  llevas,
  metas,
  catalogo,
  recetas,
  pocoApetito,
  alAnotar,
}: {
  fecha: string
  llevas: { proteina: number; fibra: number }
  metas: { proteina: number; fibra: number }
  catalogo: Catalogo
  recetas: Receta[]
  pocoApetito: boolean
  alAnotar: (a: Alimento) => void
}) {
  const alacena = useAlacena()
  const basicos = useBasicos()
  const cerrada = useLiveQuery(() => leerAjuste('sugerenciaCerradaEl', ''), [], '')
  const hora = new Date().getHours()

  const s = useMemo(
    () => (alacena ? sugerir({ llevas, metas, hora, pocoApetito, alacena, basicos, recetas, alimentos: catalogo.porId }) : null),
    [alacena, basicos, recetas, catalogo, llevas, metas, hora, pocoApetito],
  )
  if (!s || cerrada === fecha) return null

  return (
    <section aria-label="Una idea para hoy" className="flex flex-col gap-3 rounded-[26px] bg-verde-claro p-4 text-noche">
      <div className="flex items-start gap-2">
        <p className="flex-1 text-sm">
          {pocoApetito ? 'Sin hambre, algo fácil. ' : ''}Hoy te faltan unos <strong>{formatearNumero(s.falta, 0)} g de {NOMBRE[s.nutriente]}</strong>. Con lo que tienes en casa:
        </p>
        <button
          type="button"
          onClick={() => guardarAjuste('sugerenciaCerradaEl', fecha)}
          aria-label="Ahora no"
          className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-crema/60"
        >
          <Icono nombre="cerrar" tam={16} />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {s.receta && (
          <a href={href('recetas', s.receta.receta.id)} className="flex items-center gap-3 rounded-[20px] bg-crema/70 px-4 py-3 transition-transform duration-150 ease-out active:scale-[0.98]">
            <Icono nombre="olla" tam={20} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{s.receta.receta.nombre}</span>
              <span className="block text-[13px]">
                Tienes todo · {formatearNumero(s.receta.aporte, 0)} g de {NOMBRE[s.nutriente]} por porción
              </span>
            </span>
          </a>
        )}
        {s.alimento && (
          <button
            type="button"
            onClick={() => s.alimento && alAnotar(s.alimento.alimento)}
            className="flex items-center gap-3 rounded-[20px] bg-crema/70 px-4 py-3 text-left transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <Icono nombre="agregar" tam={20} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{nombreVisible(s.alimento.alimento)}</span>
              <span className="block text-[13px]">
                {s.alimento.porcion} · {formatearNumero(s.alimento.aporte, 0)} g de {NOMBRE[s.nutriente]}
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  )
}
