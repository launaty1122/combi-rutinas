import type { Alimento, CategoriaAlimento, Nutrientes } from '../logica/tipos'
import taco from './alimentos-taco.json'
import usda from './alimentos-usda.json'
import { ALIAS_ES } from './alias-es'
import { EXTRAS_USDA, TACO_REEMPLAZADOS } from './extras-usda'
import { LIQUIDOS, PORCIONES } from './porciones'
import { completarPorciones } from './porciones-caseras'
import { ARMADOS, PREPARADOS } from './preparados'

interface Fila {
  id: string
  nombre: string
  categoria?: string
  n: Nutrientes
}

// Une la tabla TACO con los nombres en español y las porciones.
export const ALIMENTOS_TACO: Alimento[] = (taco as Fila[]).map((f) => {
  const numero = Number(f.id.replace('taco-', ''))
  return {
    id: f.id,
    nombre: f.nombre,
    alias: ALIAS_ES[numero] ?? [],
    categoria: f.categoria as CategoriaAlimento,
    fuente: 'TACO',
    n: f.n,
    porciones: PORCIONES[numero] ?? [],
    liquido: LIQUIDOS.has(numero) || undefined,
  }
})

// Alimentos que TACO no trae, del USDA.
export const ALIMENTOS_USDA: Alimento[] = (usda as Fila[]).map((f) => {
  const extra = EXTRAS_USDA[f.id.replace('usda-', '')]
  return {
    id: f.id,
    nombre: f.nombre,
    alias: extra?.alias ?? [],
    categoria: extra?.categoria ?? 'otros',
    fuente: 'USDA',
    n: f.n,
    porciones: extra?.porciones ?? [],
    liquido: extra?.liquido,
  }
})

/** Pone a los preparados de las tablas su nombre en español, sus porciones y sus partes del plato. */
function conPreparado(a: Alimento): Alimento {
  const p = PREPARADOS[a.id]
  if (!p) return a
  return {
    ...a,
    alias: [...new Set([...a.alias, ...(p.alias ?? [])])],
    porciones: p.porciones ?? a.porciones,
    categoria: p.aPreparados ? 'preparados' : a.categoria,
    partes: p.partes,
  }
}

const TABLAS = [...ALIMENTOS_TACO, ...ALIMENTOS_USDA].map(conPreparado).map(completarPorciones)
const POR_ID = new Map(TABLAS.map((a) => [a.id, a]))

/** Calcula los nutrientes (por 100 g) de una comida armada a partir de sus ingredientes. */
function nutrientesArmado(ingredientes: [string, number][], pesoFinal: number): Nutrientes {
  const suma: Partial<Record<keyof Nutrientes, number | null>> = {}
  for (const [id, gramos] of ingredientes) {
    const ing = POR_ID.get(id)
    if (!ing) throw new Error(`Preparado con un ingrediente que no existe: ${id}`)
    for (const [k, v] of Object.entries(ing.n) as [keyof Nutrientes, number | null][]) {
      if (v === null) suma[k] = suma[k] ?? null
      else suma[k] = (suma[k] ?? 0) + (v * gramos) / 100
    }
  }
  return Object.fromEntries(
    Object.entries(suma).map(([k, v]) => [k, v === null || v === undefined ? null : Math.round((v / pesoFinal) * 100 * 100) / 100]),
  ) as Nutrientes
}

export const ALIMENTOS_ARMADOS: Alimento[] = ARMADOS.map((p) => ({
  id: p.id,
  nombre: 'Aproximado, con sus ingredientes típicos',
  alias: p.alias,
  categoria: 'preparados',
  fuente: 'calculado',
  n: nutrientesArmado(p.ingredientes, p.pesoFinal ?? p.ingredientes.reduce((s, [, g]) => s + g, 0)),
  porciones: p.porciones,
  partes: p.partes,
}))

/**
 * Todos los alimentos de base (sin contar los personalizados, que viven en el celular).
 * Se ocultan los de TACO que el USDA reemplaza (ver TACO_REEMPLAZADOS).
 */
export const ALIMENTOS_BASE: Alimento[] = [
  ...TABLAS.filter((a) => !TACO_REEMPLAZADOS.has(a.id)),
  ...ALIMENTOS_ARMADOS,
]

/** Nombre para mostrar: el alias en español si existe; si no, el original. */
export function nombreVisible(a: Pick<Alimento, 'nombre' | 'alias'>): string {
  return a.alias[0] ?? a.nombre
}
