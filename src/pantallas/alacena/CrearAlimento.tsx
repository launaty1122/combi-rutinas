import { useState } from 'react'
import { Icono } from '../../componentes/Icono'
import { nombreVisible } from '../../datos/alimentos'
import { CATEGORIAS } from '../../datos/categorias'
import { useCatalogo } from '../../datos/catalogo'
import { buscarParecidos } from '../../logica/buscar'
import { guardarAlimentoPersonal } from '../../db/alimentos'
import { nuevoId } from '../../db/db'
import { crearAlimentoPersonal, leerNumero, valoresDe } from '../../logica/personales'
import { LeerTablaFoto } from './LeerTablaFoto'
import type { Alimento, CategoriaAlimento, Nutriente, Partes, Porcion } from '../../logica/tipos'
import { BOTON_PRINCIPAL } from '../../componentes/estilos'

const CAMPOS: { k: Nutriente; nombre: string; unidad: string; principal?: boolean }[] = [
  { k: 'kcal', nombre: 'Energía', unidad: 'kcal', principal: true },
  { k: 'proteina', nombre: 'Proteína', unidad: 'g', principal: true },
  { k: 'carbohidratos', nombre: 'Carbohidratos', unidad: 'g', principal: true },
  { k: 'fibra', nombre: 'Fibra', unidad: 'g', principal: true },
  { k: 'grasa', nombre: 'Grasas totales', unidad: 'g', principal: true },
  { k: 'grasaSaturada', nombre: 'Grasas saturadas', unidad: 'g' },
  { k: 'sodio', nombre: 'Sodio', unidad: 'mg' },
  { k: 'calcio', nombre: 'Calcio', unidad: 'mg' },
  { k: 'hierro', nombre: 'Hierro', unidad: 'mg' },
  { k: 'potasio', nombre: 'Potasio', unidad: 'mg' },
  { k: 'vitaminaC', nombre: 'Vitamina C', unidad: 'mg' },
  { k: 'vitaminaA', nombre: 'Vitamina A', unidad: 'µg' },
]

/**
 * Crear un alimento propio copiando la tabla nutricional del empaque.
 * En Brasil la tabla trae "por porción" y "por 100 g": se puede usar cualquiera.
 * Si no hay empaque (algo casero o de la calle), se copian los valores de un alimento parecido.
 */
export function CrearAlimento({
  nombreInicial = '',
  inicial,
  plantilla,
  alGuardar,
}: {
  nombreInicial?: string
  /** Para editar un alimento propio que ya existe. */
  inicial?: Alimento
  /** Datos para empezar (por ejemplo, de un código de barras); los valores son por 100 g. */
  plantilla?: { nombre: string; n: Alimento['n']; porcion?: { nombre: string; gramos: number } }
  alGuardar: (a: Alimento) => void
}) {
  const base0 = inicial ?? (plantilla ? { nombre: plantilla.nombre, n: plantilla.n, porciones: plantilla.porcion ? [plantilla.porcion] : [] } : undefined)
  const [nombre, setNombre] = useState(base0?.nombre ?? nombreInicial)
  const [categoria, setCategoria] = useState<CategoriaAlimento>(inicial?.categoria ?? 'otros')
  const [base, setBase] = useState<'100' | 'porcion'>('100')
  const [gramosPorcion, setGramosPorcion] = useState(base0?.porciones[0] ? String(base0.porciones[0].gramos) : '')
  const [nombrePorcion, setNombrePorcion] = useState(base0?.porciones[0]?.nombre ?? '')
  const [liquido, setLiquido] = useState(!!inicial?.liquido)
  // Se guardan todos los nutrientes, también los que no se ven en el formulario.
  const [valores, setValores] = useState<Partial<Record<Nutriente, string>>>(() => (base0 ? valoresDe(base0) : {}))
  const [verMas, setVerMas] = useState(false)
  // Lo que el formulario no muestra pero no se debe perder al guardar.
  const [porcionesExtra, setPorcionesExtra] = useState<Porcion[]>(inicial?.porciones.slice(1) ?? [])
  const [partes, setPartes] = useState<Partes | undefined>(inicial?.partes)
  const [copiadoDe, setCopiadoDe] = useState<Alimento | null>(null)

  function copiar(a: Alimento) {
    setCopiadoDe(a)
    setValores(valoresDe(a))
    setBase('100')
    setCategoria(a.categoria)
    setLiquido(!!a.liquido)
    setPartes(a.partes)
    setNombrePorcion(a.porciones[0]?.nombre ?? '')
    setGramosPorcion(a.porciones[0] ? String(a.porciones[0].gramos) : '')
    setPorcionesExtra(a.porciones.slice(1))
  }

  const gPorcion = leerNumero(gramosPorcion) ?? 0
  const gramosBase = base === '100' ? 100 : gPorcion
  const valido = nombre.trim() !== '' && gramosBase > 0 && CAMPOS.some((c) => leerNumero(valores[c.k]) !== null)

  async function guardar() {
    const primera = nombrePorcion.trim() && gPorcion > 0 ? [{ nombre: nombrePorcion.trim(), gramos: gPorcion }] : []
    const porciones = [...primera, ...porcionesExtra.filter((p) => p.nombre !== primera[0]?.nombre)]
    const a = crearAlimentoPersonal(
      { nombre, categoria, gramosBase, valores, porciones, liquido, partes },
      inicial?.id ?? nuevoId('p-'),
    )
    await guardarAlimentoPersonal(a)
    alGuardar(a)
  }

  const u = liquido ? 'ml' : 'g'
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (valido) guardar()
      }}
    >
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Nombre
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej.: Whey de mi marca"
          className="h-12 rounded-2xl bg-pista px-4 text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-limon"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Categoría
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value as CategoriaAlimento)}
          className="h-12 rounded-2xl bg-pista px-3 text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-limon"
        >
          {CATEGORIAS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={liquido} onChange={(e) => setLiquido(e.target.checked)} className="size-5 accent-finca" />
        Es líquido (se mide en ml)
      </label>

      {!inicial && !plantilla && <CopiarDeParecido copiadoDe={copiadoDe} sugerencia={nombre} alCopiar={copiar} />}

      <LeerTablaFoto
        alLeer={(t) => {
          setValores((v) => ({ ...v, ...t.valores }))
          setBase(t.base === 'por100' ? '100' : 'porcion')
          if (t.gramosPorcion) {
            setGramosPorcion(String(t.gramosPorcion))
            setNombrePorcion((n) => n || '1 porción')
          }
        }}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">Porción (como dice el empaque)</legend>
        <div className="grid grid-cols-[1fr_7rem] gap-2">
          <input
            value={nombrePorcion}
            onChange={(e) => setNombrePorcion(e.target.value)}
            placeholder="1 scoop, 1 pote…"
            aria-label="Nombre de la porción"
            className="h-12 rounded-2xl bg-pista px-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-limon"
          />
          <label className="flex h-12 items-center rounded-2xl bg-pista pr-3 focus-within:ring-3 focus-within:ring-limon">
            <input
              value={gramosPorcion}
              onChange={(e) => setGramosPorcion(e.target.value)}
              inputMode="decimal"
              placeholder="30"
              aria-label={`Gramos de la porción (${u})`}
              className="w-full min-w-0 bg-transparent px-3 text-right font-medium outline-none"
            />
            <span className="text-sm text-tinta-suave">{u}</span>
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">Los valores que vas a copiar son…</legend>
        <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-full bg-pista p-1">
          {(
            [
              ['100', `por 100 ${u}`],
              ['porcion', 'por porción'],
            ] as const
          ).map(([id, txt]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={base === id}
              onClick={() => setBase(id)}
              className={`h-10 rounded-full text-sm font-bold ${base === id ? 'bg-noche text-crema dark:bg-limon-verde dark:text-noche' : ''}`}
            >
              {txt}
            </button>
          ))}
        </div>
        {base === 'porcion' && gPorcion <= 0 && (
          <p className="text-sm text-tinta-suave">Escribe arriba cuántos {u} tiene la porción.</p>
        )}
      </fieldset>

      <div className="grid grid-cols-2 gap-2">
        {CAMPOS.filter((c) => c.principal || verMas).map((c) => (
          <label key={c.k} className="flex flex-col gap-1 text-[13px] font-bold">
            {c.nombre}
            <span className="flex h-11 items-center rounded-2xl bg-pista pr-3 focus-within:ring-3 focus-within:ring-limon">
              <input
                value={valores[c.k] ?? ''}
                onChange={(e) => setValores((v) => ({ ...v, [c.k]: e.target.value }))}
                inputMode="decimal"
                placeholder="sin dato"
                className="w-full min-w-0 bg-transparent px-3 text-base font-medium outline-none placeholder:text-tinta-suave/70"
              />
              <span className="text-xs text-tinta-suave">{c.unidad}</span>
            </span>
          </label>
        ))}
      </div>
      <button type="button" onClick={() => setVerMas((v) => !v)} className="self-start text-sm font-bold underline underline-offset-2">
        {verMas ? 'Menos nutrientes' : 'Más nutrientes (sodio, calcio, hierro…)'}
      </button>
      <p className="text-xs text-tinta-suave">Lo que dejes vacío queda como "sin dato", nunca como 0.</p>

      <button
        type="submit"
        disabled={!valido}
        className={`${BOTON_PRINCIPAL} flex items-center justify-center gap-2`}
      >
        <Icono nombre="check" tam={20} /> Guardar alimento
      </button>
    </form>
  )
}

/**
 * "Parecido a…": para lo que no tiene empaque (la arepa de la esquina, la torta de la abuela).
 * Busca en la misma base y copia sus valores; después se cambia lo que se sepa distinto.
 */
function CopiarDeParecido({ copiadoDe, sugerencia, alCopiar }: { copiadoDe: Alimento | null; sugerencia: string; alCopiar: (a: Alimento) => void }) {
  const catalogo = useCatalogo()
  const [abierto, setAbierto] = useState(false)
  const [q, setQ] = useState('')

  if (copiadoDe && !abierto) {
    return (
      <div className="flex items-start gap-3 rounded-[20px] bg-verde-claro px-4 py-3 text-sm text-noche">
        <p className="min-w-0 flex-1">
          Copié los valores de <strong>{nombreVisible(copiadoDe)}</strong>. Cambia lo que sepas distinto.
        </p>
        <button type="button" onClick={() => setAbierto(true)} className="shrink-0 font-bold underline underline-offset-2">
          Cambiar
        </button>
      </div>
    )
  }
  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => {
          setQ(sugerencia.trim())
          setAbierto(true)
        }}
        className="flex min-h-12 items-center gap-2 rounded-full bg-pista px-5 text-left text-sm font-bold"
      >
        <Icono nombre="buscar" tam={18} /> ¿No tiene empaque? Copiar de uno parecido
      </button>
    )
  }
  // Con pocas coincidencias se suman las de menos palabras ("arepa de la vecina" → "arepa").
  const exactos = q.trim() ? catalogo.buscar(q, 8) : []
  const mas = exactos.length < 4 ? (buscarParecidos(catalogo.buscar, q, 8)?.resultados ?? []) : []
  const resultados = [...new Map([...exactos, ...mas].map((x) => [x.id, x])).values()].slice(0, 8)
  return (
    <section className="flex flex-col gap-2 rounded-[22px] bg-tarjeta p-3">
      <p className="text-sm font-bold">¿A qué se parece?</p>
      <label className="flex h-12 items-center gap-3 rounded-full bg-pista px-4">
        <Icono nombre="buscar" className="text-tinta-suave" />
        <input
          type="search"
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ej.: arepa, torta, empanada"
          aria-label="Buscar un alimento parecido"
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-tinta-suave"
        />
      </label>
      {q.trim() !== '' && resultados.length === 0 && <p className="px-1 text-sm text-tinta-suave">No encontré "{q}". Prueba con una palabra.</p>}
      <ul className="flex flex-col">
        {resultados.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => {
                alCopiar(a)
                setAbierto(false)
              }}
              className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors duration-150 active:bg-pista"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{nombreVisible(a)}</span>
                <span className="block truncate text-xs text-tinta-suave">{a.n.kcal === null ? '?' : Math.round(a.n.kcal)} kcal por 100 {a.liquido ? 'ml' : 'g'}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setAbierto(false)} className="h-10 self-start text-sm font-bold text-tinta-suave">
        Cerrar
      </button>
    </section>
  )
}
