import { useMemo, useState } from 'react'
import { Icono } from '../../componentes/Icono'
import { useDiasPastilla } from '../../db/ajustes'
import { useHistorial } from '../../db/medidas'
import { hoyISO } from '../../logica/fechas'
import { cercaniaMetas, diasEntre, semanasDelMes, type MetasDia } from '../../logica/progreso'
import { href } from '../../rutas'

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
// Cuatro tonos del color principal: más intenso = más cerca de tus metas.
const TONOS = [18, 40, 65, 100]
const tono = (c: number) => TONOS[Math.min(3, Math.floor(c * 4))]

/**
 * Tu constancia del mes: cada día pintado según qué tan cerca estuviste de tus metas
 * (proteína, fibra y agua). Tocar un día abre Hoy en esa fecha.
 */
export function Calendario({ metas }: { metas: MetasDia }) {
  const hoy = hoyISO()
  const [anioHoy, mesHoy] = hoy.split('-').map(Number)
  const [mes, setMes] = useState({ anio: anioHoy, mes: mesHoy })
  const semanas = useMemo(() => semanasDelMes(mes.anio, mes.mes), [mes])
  const dias = semanas.flat().filter((d): d is string => d !== null)
  const desde = dias[0]
  const hasta = dias.at(-1) as string
  const historial = useHistorial(desde, hasta)
  const pastilla = useDiasPastilla()

  const cercania = useMemo(() => {
    const m = new Map<string, number>()
    if (!historial) return m
    for (const d of diasEntre(desde, hasta, historial.diario, historial.agua)) {
      const c = cercaniaMetas(d, metas)
      if (c !== null) m.set(d.fecha, c)
    }
    return m
  }, [historial, desde, hasta, metas])

  const conRegistro = [...cercania.values()]
  const cumplidos = conRegistro.filter((c) => c >= 0.75).length
  const esteMes = mes.anio === anioHoy && mes.mes === mesHoy
  const nombreMes = new Date(mes.anio, mes.mes - 1, 1).toLocaleDateString('es', { month: 'long', year: 'numeric' })
  const mover = (n: number) => {
    const d = new Date(mes.anio, mes.mes - 1 + n, 1)
    setMes({ anio: d.getFullYear(), mes: d.getMonth() + 1 })
  }

  return (
    <div className="rounded-[26px] bg-tarjeta p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" onClick={() => mover(-1)} aria-label="Mes anterior" className="flex size-10 items-center justify-center rounded-full bg-pista">
          <Icono nombre="atras" tam={18} />
        </button>
        <p className="font-titulo text-lg font-semibold first-letter:uppercase">{nombreMes}</p>
        <button
          type="button"
          onClick={() => mover(1)}
          disabled={esteMes}
          aria-label="Mes siguiente"
          className="flex size-10 items-center justify-center rounded-full bg-pista disabled:opacity-35"
        >
          <Icono nombre="atras" tam={18} className="rotate-180" />
        </button>
      </div>

      <div className="mx-auto grid max-w-sm grid-cols-7 gap-1.5 text-center" role="grid" aria-label={`Constancia de ${nombreMes}`}>
        {DIAS.map((d, i) => (
          <span key={i} className="pb-1 text-xs font-bold text-tinta-suave" aria-hidden="true">
            {d}
          </span>
        ))}
        {semanas.flat().map((f, i) => {
          if (!f) return <span key={i} />
          const c = cercania.get(f)
          const futuro = f > hoy
          const numero = Number(f.slice(8))
          const estado = (c === undefined ? 'sin registro' : `${Math.round(c * 100)} % de tus metas`) + (pastilla.has(f) ? ', día con pastilla' : '')
          const fondo = c === undefined ? undefined : `color-mix(in srgb, var(--principal) ${tono(c)}%, transparent)`
          const contenido = (
            <span
              className={`relative flex aspect-square items-center justify-center rounded-full text-sm font-bold tabular-nums ${
                c !== undefined && tono(c) >= 65 ? 'text-crema dark:text-noche' : ''
              } ${f === hoy ? 'ring-2 ring-tinta ring-offset-2 ring-offset-tarjeta' : ''} ${futuro ? 'text-tinta-suave/50' : ''}`}
              style={{ background: fondo }}
            >
              {numero}
              {pastilla.has(f) && <span className="absolute bottom-0.5 size-1.5 rounded-full bg-chili dark:bg-rosa-claro" aria-hidden="true" />}
            </span>
          )
          return futuro ? (
            <span key={f}>{contenido}</span>
          ) : (
            <a key={f} href={href('hoy', f)} aria-label={`${numero}: ${estado}. Ver ese día`} className="transition-transform duration-150 ease-out active:scale-[0.92]">
              {contenido}
            </a>
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-sm">
          {conRegistro.length === 0
            ? 'Este mes todavía no tiene registros.'
            : `${cumplidos} de ${conRegistro.length} ${conRegistro.length === 1 ? 'día' : 'días'} muy cerca de tus metas`}
        </p>
        <span className="flex shrink-0 items-center gap-1 text-xs text-tinta-suave" aria-hidden="true">
          Lejos
          {TONOS.map((t) => (
            <span key={t} className="size-3 rounded-full" style={{ background: `color-mix(in srgb, var(--principal) ${t}%, transparent)` }} />
          ))}
          Cerca
        </span>
      </div>
      {[...pastilla].some((f) => f >= desde && f <= hasta) && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-tinta-suave">
          <span className="size-1.5 rounded-full bg-chili dark:bg-rosa-claro" aria-hidden="true" /> Días con pastilla
        </p>
      )}
    </div>
  )
}
