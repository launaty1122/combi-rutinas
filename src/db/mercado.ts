import { useLiveQuery } from 'dexie-react-hooks'
import { hoyISO } from '../logica/fechas'
import { fusionarConLista, sugerirCompras, terminarCompra, type RecetaPlaneada } from '../logica/mercado'
import type { ItemMercado, PrecioGuardado } from '../logica/tipos'
import { BASICOS_POR_DEFECTO, guardarAjuste, leerAjuste } from './ajustes'
import { db, nuevoId } from './db'

export function useMercado(): ItemMercado[] | undefined {
  return useLiveQuery(() => db.mercado.toArray(), [])
}

export function usePrecios(): Map<string, PrecioGuardado> {
  const lista = useLiveQuery(() => db.precios.toArray(), [], [] as PrecioGuardado[])
  return new Map(lista.map((p) => [p.clave, p]))
}

export async function agregarAlMercado(datos: Omit<ItemMercado, 'id' | 'creado' | 'comprado'>): Promise<void> {
  await db.mercado.add({ ...datos, id: nuevoId('m-'), creado: new Date().toISOString(), comprado: false })
}

export async function actualizarMercado(id: string, cambios: Partial<ItemMercado>): Promise<void> {
  await db.mercado.update(id, cambios)
}

export async function borrarDelMercado(id: string): Promise<void> {
  await db.mercado.delete(id)
}

/** Para "Deshacer": vuelve a poner una línea que se quitó. */
export async function restaurarEnMercado(item: ItemMercado): Promise<void> {
  await db.mercado.put(item)
}

export async function alternarComprado(id: string): Promise<void> {
  const i = await db.mercado.get(id)
  if (i) await db.mercado.update(id, { comprado: !i.comprado })
}

/** Terminar la compra: lo comprado pasa a la alacena, se recuerdan precios y se guarda el total. */
export async function terminarCompraDB(): Promise<{ total: number; alAlacena: number; items: number }> {
  const hoy = hoyISO()
  const lista = await db.mercado.toArray()
  const r = terminarCompra(lista, hoy)
  await db.transaction('rw', [db.mercado, db.alacena, db.precios, db.compras, db.ajustes], async () => {
    for (const nuevo of r.nuevosEnAlacena) await db.alacena.add({ ...nuevo, id: nuevoId('a-') })
    await db.precios.bulkPut(r.precios)
    await db.mercado.bulkDelete(r.terminados)
    if (r.terminados.length) await db.compras.add({ id: nuevoId('c-'), fecha: hoy, total: r.total, items: r.terminados.length })
    // Lo que volvió a la alacena ya no está "acabado".
    const acabados = await leerAjuste<string[]>('acabados', [])
    const comprados = new Set(r.nuevosEnAlacena.map((n) => n.alimentoId))
    await guardarAjuste('acabados', acabados.filter((id) => !comprados.has(id)))
  })
  return { total: r.total, alAlacena: r.nuevosEnAlacena.length, items: r.terminados.length }
}

// ——— Recetas que planeas cocinar ———

export function usePlaneadas(): RecetaPlaneada[] {
  return useLiveQuery(() => leerAjuste<RecetaPlaneada[]>('recetasPlaneadas', []), [], [])
}

export async function planearReceta(recetaId: string, porciones: number): Promise<void> {
  const actual = await leerAjuste<RecetaPlaneada[]>('recetasPlaneadas', [])
  await guardarAjuste('recetasPlaneadas', [...actual.filter((p) => p.recetaId !== recetaId), { recetaId, porciones }])
}

export async function quitarPlaneada(recetaId: string): Promise<void> {
  const actual = await leerAjuste<RecetaPlaneada[]>('recetasPlaneadas', [])
  await guardarAjuste('recetasPlaneadas', actual.filter((p) => p.recetaId !== recetaId))
}

// ——— Mínimos "siempre en casa" ———

export function useMinimos(): Record<string, number> {
  return useLiveQuery(() => leerAjuste<Record<string, number>>('minimos', {}), [], {})
}

export async function guardarMinimo(alimentoId: string, gramos: number | null): Promise<void> {
  const actual = await leerAjuste<Record<string, number>>('minimos', {})
  const nuevo = { ...actual }
  if (gramos && gramos > 0) nuevo[alimentoId] = gramos
  else delete nuevo[alimentoId]
  await guardarAjuste('minimos', nuevo)
}

// ——— Lo que se acabó ———

export function useAcabados(): string[] {
  return useLiveQuery(() => leerAjuste<string[]>('acabados', []), [], [])
}

export async function marcarAcabados(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  const actual = await leerAjuste<string[]>('acabados', [])
  await guardarAjuste('acabados', [...new Set([...actual, ...ids])])
}

export async function olvidarAcabado(id: string): Promise<void> {
  const actual = await leerAjuste<string[]>('acabados', [])
  await guardarAjuste('acabados', actual.filter((x) => x !== id))
}

// ——— Receta → lista del mercado ———

export interface DeshacerReceta {
  planeadas: RecetaPlaneada[]
  creados: string[]
  antes: { id: string; gramos: number }[]
}

/**
 * "Agregar al mercado" desde una receta: la deja en "Cocinaré esta semana" y pasa a la lista lo que falta
 * (sumando todas las recetas de la semana y restando lo que hay en la alacena y en la lista).
 */
export async function agregarRecetaAlMercado(recetaId: string, porciones: number): Promise<{ lineas: number; deshacer: DeshacerReceta }> {
  return db.transaction('rw', [db.mercado, db.ajustes, db.alacena, db.recetas], async () => {
    const planeadasAntes = await leerAjuste<RecetaPlaneada[]>('recetasPlaneadas', [])
    await planearReceta(recetaId, porciones)
    const [alacena, lista, recetas, planeadas, basicos] = await Promise.all([
      db.alacena.toArray(),
      db.mercado.toArray(),
      db.recetas.toArray(),
      leerAjuste<RecetaPlaneada[]>('recetasPlaneadas', []),
      leerAjuste<string[]>('basicos', BASICOS_POR_DEFECTO),
    ])
    const sugerencias = sugerirCompras({
      alacena,
      basicos: new Set(basicos),
      planeadas,
      recetas: new Map(recetas.map((r) => [r.id, r])),
      minimos: {},
      acabados: [],
      lista,
    })
    const { sumar, nuevos } = fusionarConLista(sugerencias, lista)
    const antes = sumar.map((s) => ({ id: s.id, gramos: lista.find((i) => i.id === s.id)?.gramos ?? 0 }))
    for (const s of sumar) await db.mercado.update(s.id, { gramos: s.gramos })
    const creados: string[] = []
    for (const n of nuevos) {
      const id = nuevoId('m-')
      creados.push(id)
      await db.mercado.add({ id, tipo: 'alimento', alimentoId: n.alimentoId, gramos: n.gramos, motivo: 'receta', comprado: false, creado: new Date().toISOString() })
    }
    return { lineas: sumar.length + nuevos.length, deshacer: { planeadas: planeadasAntes, creados, antes } }
  })
}

export async function deshacerRecetaEnMercado(d: DeshacerReceta): Promise<void> {
  await db.transaction('rw', [db.mercado, db.ajustes], async () => {
    await db.mercado.bulkDelete(d.creados)
    for (const a of d.antes) await db.mercado.update(a.id, { gramos: a.gramos })
    await guardarAjuste('recetasPlaneadas', d.planeadas)
  })
}

// ——— Compra desde la foto de una factura ———

export interface DeshacerFactura {
  alacena: string[]
  mercado: ItemMercado[]
  precios: { clave: string; antes?: PrecioGuardado }[]
  compra?: string
  acabados: string[]
}

/**
 * Lo mismo que "Terminar compra", pero desde una factura: lo comprado entra a la alacena,
 * se recuerdan los precios, sale de la lista del mercado (si estaba) y deja de estar "acabado".
 */
export async function guardarCompraDeFactura(items: { alimentoId: string; gramos: number; precio?: number }[]): Promise<DeshacerFactura> {
  const hoy = hoyISO()
  return db.transaction('rw', [db.mercado, db.alacena, db.precios, db.compras, db.ajustes], async () => {
    const d: DeshacerFactura = { alacena: [], mercado: [], precios: [], acabados: await leerAjuste<string[]>('acabados', []) }
    for (const i of items) {
      const id = nuevoId('a-')
      await db.alacena.add({ id, alimentoId: i.alimentoId, gramos: i.gramos, compradoEl: hoy })
      d.alacena.push(id)
      if (typeof i.precio === 'number') {
        d.precios.push({ clave: i.alimentoId, antes: await db.precios.get(i.alimentoId) })
        await db.precios.put({ clave: i.alimentoId, precio: i.precio, gramos: i.gramos, fecha: hoy })
      }
    }
    const ids = new Set(items.map((i) => i.alimentoId))
    d.mercado = (await db.mercado.toArray()).filter((m) => m.tipo === 'alimento' && m.alimentoId && ids.has(m.alimentoId))
    await db.mercado.bulkDelete(d.mercado.map((m) => m.id))
    await guardarAjuste('acabados', d.acabados.filter((id) => !ids.has(id)))
    const total = Math.round(items.reduce((s, i) => s + (i.precio ?? 0), 0) * 100) / 100
    if (total > 0) {
      d.compra = nuevoId('c-')
      await db.compras.add({ id: d.compra, fecha: hoy, total, items: items.length })
    }
    return d
  })
}

export async function deshacerCompraDeFactura(d: DeshacerFactura): Promise<void> {
  await db.transaction('rw', [db.mercado, db.alacena, db.precios, db.compras, db.ajustes], async () => {
    await db.alacena.bulkDelete(d.alacena)
    await db.mercado.bulkPut(d.mercado)
    for (const p of [...d.precios].reverse()) {
      if (p.antes) await db.precios.put(p.antes)
      else await db.precios.delete(p.clave)
    }
    if (d.compra) await db.compras.delete(d.compra)
    await guardarAjuste('acabados', d.acabados)
  })
}
