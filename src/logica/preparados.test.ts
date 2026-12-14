import { describe, expect, it } from 'vitest'
import { ALIMENTOS_ARMADOS, ALIMENTOS_BASE, ALIMENTOS_TACO, ALIMENTOS_USDA } from '../datos/alimentos'
import { ARMADOS, PREPARADOS } from '../datos/preparados'
import { crearBuscador } from './buscar'
import { platoDe } from './plato'
import { interpretarTexto } from './texto-comida'

const porId = new Map(ALIMENTOS_BASE.map((a) => [a.id, a]))
const buscar = crearBuscador(ALIMENTOS_BASE)

describe('comidas preparadas', () => {
  it('cada preparado apunta a un alimento que existe en las tablas', () => {
    const tablas = new Set([...ALIMENTOS_TACO, ...ALIMENTOS_USDA].map((a) => a.id))
    for (const id of Object.keys(PREPARADOS)) expect(tablas.has(id), id).toBe(true)
  })

  it('los ids no se repiten y las partes no pasan de 1', () => {
    const ids = ALIMENTOS_BASE.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const a of ALIMENTOS_BASE.filter((x) => x.partes)) {
      const total = (a.partes?.vegetal ?? 0) + (a.partes?.proteina ?? 0) + (a.partes?.carbohidrato ?? 0)
      expect(total, a.alias[0]).toBeLessThanOrEqual(1)
    }
  })

  it('las armadas tienen nutrientes razonables y porción', () => {
    expect(ALIMENTOS_ARMADOS).toHaveLength(ARMADOS.length)
    for (const a of ALIMENTOS_ARMADOS) {
      expect(a.n.kcal, a.alias[0]).toBeGreaterThan(20)
      expect(a.n.kcal, a.alias[0]).toBeLessThan(450)
      expect(a.n.proteina, a.alias[0]).not.toBeNull()
      expect(a.porciones.length, a.alias[0]).toBeGreaterThan(0)
    }
  })

  it('una arepa con queso tiene más proteína que una con mantequilla', () => {
    const queso = porId.get('prep-arepa-queso')!
    const mantequilla = porId.get('prep-arepa-mantequilla')!
    expect(queso.n.proteina!).toBeGreaterThan(mantequilla.n.proteina!)
  })

  it.each([
    ['arepa con queso', 'prep-arepa-queso'],
    ['bandeja paisa', 'prep-bandeja-paisa'],
    ['prato feito', 'prep-prato-feito'],
    ['corrientazo', 'prep-prato-feito'],
    ['coxinha', 'taco-386'],
    ['pandebono', 'taco-140'],
    ['strogonoff de pollo', 'taco-538'],
    ['perro caliente', 'prep-perro-caliente'],
    ['misto quente', 'prep-misto-quente'],
    ['açaí na tigela', 'prep-acai-tigela'],
    ['ensalada de frutas', 'prep-ensalada-frutas'],
    ['salpicón', 'prep-salpicon'],
    ['fresas con crema', 'prep-fresas-crema'],
  ])('al buscar "%s" aparece primero', (q, id) => {
    expect(buscar(q)[0]?.id).toBe(id)
  })

  it('las comidas de la calle pasan a Preparados (el pão de queijo ya no es verdura)', () => {
    expect(porId.get('taco-140')!.categoria).toBe('preparados')
    expect(porId.get('taco-386')!.categoria).toBe('preparados')
  })
})

describe('preparados en el plato equilibrado', () => {
  const sinRecetas = new Map()

  it('una bandeja paisa llena proteína y carbohidrato', () => {
    const p = platoDe([{ tipo: 'alimento', alimentoId: 'prep-bandeja-paisa', gramos: 620 }], porId, sinRecetas)
    expect(p.proteina).toBe(1)
    expect(p.carbohidrato).toBe(1)
  })

  it('la papa y la yuca cuentan como carbohidrato, no como verdura', () => {
    const p = platoDe([{ tipo: 'alimento', alimentoId: 'taco-91', gramos: 150 }], porId, sinRecetas)
    expect(p.vegetal).toBe(0)
    expect(p.carbohidrato).toBe(1)
  })

  it('el pão de queijo ya no llena la parte de verduras', () => {
    const p = platoDe([{ tipo: 'alimento', alimentoId: 'taco-140', gramos: 80 }], porId, sinRecetas)
    expect(p.vegetal).toBe(0)
    expect(p.carbohidrato).toBeGreaterThan(0)
  })
})

describe('dictar comidas preparadas', () => {
  it('"dos empanadas colombianas" usa la porción por unidad', () => {
    const r = interpretarTexto('dos empanadas colombianas en la merienda', buscar)
    const parte = r.partes[0]
    expect(parte.alimento?.id).toBe('prep-empanada-colombiana')
    expect(parte.gramos).toBe(180)
  })
})
