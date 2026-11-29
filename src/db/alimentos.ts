import { useLiveQuery } from 'dexie-react-hooks'
import type { Alimento } from '../logica/tipos'
import { db } from './db'

export function useAlimentosPersonales(): Alimento[] {
  return useLiveQuery(() => db.alimentosPersonales.toArray(), [], [] as Alimento[])
}

export async function guardarAlimentoPersonal(a: Alimento): Promise<void> {
  await db.alimentosPersonales.put(a)
}

/** Dónde se usa este alimento (para avisar antes de borrarlo). El diario guarda su propia copia, no cuenta. */
export async function usosDeAlimento(id: string): Promise<string[]> {
  const recetas = await db.recetas.filter((r) => r.ingredientes.some((i) => i.alimentoId === id)).count()
  const alacena = await db.alacena.where('alimentoId').equals(id).count()
  const mercado = await db.mercado.filter((i) => i.alimentoId === id).count()
  const guardadas = await db.comidasGuardadas.filter((c) => c.items.some((i) => i.tipo === 'alimento' && i.alimentoId === id)).count()
  const usos: string[] = []
  if (recetas) usos.push(recetas === 1 ? '1 receta' : `${recetas} recetas`)
  if (alacena) usos.push('la alacena')
  if (mercado) usos.push('la lista del mercado')
  if (guardadas) usos.push(guardadas === 1 ? '1 comida guardada' : `${guardadas} comidas guardadas`)
  return usos
}

export async function borrarAlimentoPersonal(id: string): Promise<void> {
  await db.alimentosPersonales.delete(id)
}
