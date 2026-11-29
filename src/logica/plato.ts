import { calcularDisponibilidad } from './disponibilidad'
import { escalarIngredientes } from './escalar'
import { nutricionReceta, nutrientesDe } from './nutricion'
import type { Alimento, CategoriaAlimento, ItemAlacena, ItemComida, MomentoComida, Receta } from './tipos'

// ——— El plato equilibrado ———
// ½ verduras y frutas, ¼ proteína, ¼ carbohidrato. Sin contar calorías: solo qué partes tiene tu plato.

export type ParteDelPlato = 'vegetal' | 'proteina' | 'carbohidrato'

const PARTE_DE: Partial<Record<CategoriaAlimento, ParteDelPlato>> = {
  verduras: 'vegetal',
  frutas: 'vegetal',
  proteinas: 'proteina',
  legumbres: 'proteina',
  lacteos: 'proteina',
  granos: 'carbohidrato',
}

/** Gramos que llenan cada parte en una comida principal (aproximados, como una porción normal). */
export const LLENO: Record<ParteDelPlato, number> = { vegetal: 150, proteina: 90, carbohidrato: 90 }

/** Qué tan llena está cada parte del plato, de 0 a 1. */
export type Plato = Record<ParteDelPlato, number>

/** Arma el plato de una comida (alimentos sueltos y recetas, que se separan en sus ingredientes). */
export function platoDe(items: ItemComida[], alimentos: Map<string, Alimento>, recetas: Map<string, Receta>): Plato {
  const gramos: Record<ParteDelPlato, number> = { vegetal: 0, proteina: 0, carbohidrato: 0 }
  const sumar = (alimentoId: string, g: number) => {
    const a = alimentos.get(alimentoId)
    const parte = a ? PARTE_DE[a.categoria] : undefined
    if (parte) gramos[parte] += g
  }
  for (const it of items) {
    if (it.tipo === 'alimento') sumar(it.alimentoId, it.gramos)
    else {
      const r = recetas.get(it.recetaId)
      if (r) for (const ing of escalarIngredientes(r, it.porciones)) sumar(ing.alimentoId, ing.gramos)
    }
  }
  return {
    vegetal: Math.min(1, gramos.vegetal / LLENO.vegetal),
    proteina: Math.min(1, gramos.proteina / LLENO.proteina),
    carbohidrato: Math.min(1, gramos.carbohidrato / LLENO.carbohidrato),
  }
}

/** Una frase amable sobre lo que le falta al plato (solo para almuerzo y cena). null si está bien. */
export function consejoPlato(p: Plato, momento: MomentoComida): string | null {
  if (momento !== 'almuerzo' && momento !== 'cena') return null
  const falta: string[] = []
  if (p.vegetal < 0.5) falta.push('verdura o fruta')
  if (p.proteina < 0.5) falta.push('proteína')
  if (p.carbohidrato < 0.3) falta.push('un carbohidrato')
  if (falta.length === 0) return 'Plato equilibrado'
  const lista = falta.length > 1 ? `${falta.slice(0, -1).join(', ')} y ${falta.at(-1)}` : falta[0]
  return `Le sumaría ${lista}`
}

// ——— Sugerencia del momento ———

export type NutrienteSugerencia = 'fibra' | 'proteina'

export interface Sugerencia {
  nutriente: NutrienteSugerencia
  /** Cuánto te falta para la meta del día (g). */
  falta: number
  /** Una receta que puedes hacer ya (tienes todo), con lo que aporta por porción. */
  receta?: { receta: Receta; aporte: number }
  /** Un alimento que tienes en casa, con lo que aporta una porción. */
  alimento?: { alimento: Alimento; aporte: number; porcion: string }
}

interface DatosSugerencia {
  /** Lo que llevas hoy. */
  llevas: { proteina: number; fibra: number }
  metas: { proteina: number; fibra: number }
  /** Hora del día (0–23): antes de la tarde todavía hay tiempo, no se sugiere nada. */
  hora: number
  alacena: ItemAlacena[]
  basicos: Set<string>
  recetas: Receta[]
  alimentos: Map<string, Alimento>
}

/**
 * Si a esta hora vas lejos de tu fibra o tu proteína, propone UNA receta que puedes hacer ya
 * y UN alimento que tienes en casa que la aporten. Solo con lo que tienes: nada que comprar.
 */
export function sugerir(d: DatosSugerencia): Sugerencia | null {
  if (d.hora < 15) return null
  const avance = (n: NutrienteSugerencia) => (d.metas[n] > 0 ? d.llevas[n] / d.metas[n] : 1)
  // Primero la fibra: es la que más ayuda a equilibrar.
  const nutriente = (['fibra', 'proteina'] as const).filter((n) => avance(n) < 0.7).sort((a, b) => avance(a) - avance(b))[0]
  if (!nutriente) return null
  const falta = Math.round(d.metas[nutriente] - d.llevas[nutriente])
  // Algo que aporte de verdad: al menos un 15 % de lo que falta (y un mínimo razonable).
  const minimo = Math.max(nutriente === 'fibra' ? 2 : 8, falta * 0.15)

  const receta = d.recetas
    .filter((r) => calcularDisponibilidad(r.ingredientes, d.alacena, d.basicos).completa)
    .map((r) => ({ receta: r, aporte: nutricionReceta(r, d.alimentos).porPorcion[nutriente] ?? 0 }))
    .filter((x) => x.aporte >= minimo)
    .sort((a, b) => b.aporte - a.aporte)[0]

  const enCasa = [...new Set(d.alacena.filter((i) => i.gramos > 0).map((i) => i.alimentoId))]
  const alimento = enCasa
    .filter((id) => !d.basicos.has(id))
    .map((id) => d.alimentos.get(id))
    .filter((a): a is Alimento => a !== undefined && a.porciones.length > 0)
    .map((a) => {
      const p = a.porciones[0]
      return { alimento: a, aporte: nutrientesDe(a, p.gramos)[nutriente] ?? 0, porcion: p.nombre }
    })
    .filter((x) => x.aporte >= minimo)
    .sort((a, b) => b.aporte - a.aporte)[0]

  if (!receta && !alimento) return null
  return { nutriente, falta, receta, alimento }
}
