import { describe, expect, it } from 'vitest'
import { ALIMENTOS_BASE } from '../datos/alimentos'
import { porcionEnPlato, porcionesPorTipo } from '../datos/porciones-caseras'
import { crearBuscador } from './buscar'
import { interpretarTexto } from './texto-comida'

const porId = new Map(ALIMENTOS_BASE.map((a) => [a.id, a]))
const buscar = crearBuscador(ALIMENTOS_BASE)
const nombres = (id: string) => porId.get(id)!.porciones.map((p) => p.nombre)

describe('porciones caseras', () => {
  it('todos los alimentos tienen al menos una porción', () => {
    const sin = ALIMENTOS_BASE.filter((a) => a.porciones.length === 0).map((a) => a.nombre)
    expect(sin).toEqual([])
  })

  it('las porciones escritas a mano se respetan (y se suma "1 porción" si falta)', () => {
    expect(nombres('taco-3')).toEqual(['1 taza', '1 cucharada', '1 porción'])
    expect(nombres('taco-489')[0]).toBe('1 huevo')
  })

  it.each([
    ['taco-561', '1 cucharón'], // fríjol cocido (ya tenía porciones a mano)
    ['taco-565', '1 cucharón'], // fríjol jalo cocido
    ['taco-79', '1 porción'], // lechuga
    ['taco-142', '1 pepino'],
    ['taco-91', '1 papa mediana'],
    ['taco-222', '1 manzana'],
    ['taco-480', '1 lata'], // gaseosa
    ['taco-462', '1 tajada'], // queso
    ['taco-459', '1 cucharada'], // leche en polvo
    ['taco-301', '1 porción'], // merluza
    ['taco-263', '1 cucharada'], // margarina
  ])('%s tiene "%s"', (id, porcion) => {
    expect(nombres(id)).toContain(porcion)
  })

  it('la leche en polvo no se mide en vasos', () => {
    expect(porcionesPorTipo({ nombre: 'Leite, de vaca, integral, pó', categoria: 'lacteos' })[0].nombre).toBe('1 cucharada')
  })

  it('en un plato va una unidad si se cuenta por unidades, si no la porción', () => {
    expect(porcionEnPlato(porId.get('taco-489')!)?.nombre).toBe('1 huevo')
    expect(porcionEnPlato(porId.get('taco-3')!)?.nombre).toBe('1 porción')
  })
})

describe('dictar un plato', () => {
  it('"un plato de arroz con fríjol y remolacha rallada" arma el plato con porciones', () => {
    const r = interpretarTexto('almorcé un plato de arroz con fríjol y remolacha rallada', buscar)
    expect(r.momento).toBe('almuerzo')
    const [arroz, frijol, remolacha] = r.partes
    expect(arroz.alimento?.id).toBe('taco-3')
    expect(arroz.gramos).toBe(150)
    expect(frijol.alimento?.id).toBe('taco-561')
    expect(frijol.gramos).toBeGreaterThanOrEqual(80)
    expect(remolacha.alimento?.id).toBe('taco-98')
    expect(remolacha.gramos).toBe(60)
    expect(r.partes.every((p) => p.seguro)).toBe(true)
  })

  it('"plato de arroz, fríjol, huevo y ensalada" pone un huevo, no 100 g', () => {
    const r = interpretarTexto('plato de arroz, fríjol, huevo y ensalada', buscar)
    expect(r.partes.map((p) => p.alimento?.id)).toEqual(['taco-3', 'taco-561', r.partes[2].alimento?.id, 'prep-ensalada-verde'])
    expect(r.partes[2].gramos).toBe(50)
    expect(r.partes[3].gramos).toBe(100)
  })

  it('fuera de un plato, sin cantidad, sigue usando la primera porción', () => {
    const r = interpretarTexto('arroz', buscar)
    expect(r.partes[0].gramos).toBe(160)
  })
})

describe('nombres en español', () => {
  it('todos los alimentos de la base tienen nombre en español', () => {
    const sinNombre = ALIMENTOS_BASE.filter((a) => a.alias.length === 0).map((a) => `${a.id} ${a.nombre}`)
    expect(sinNombre).toEqual([])
  })

  it('las búsquedas comunes dan lo esperado primero', () => {
    const primero = (q: string) => buscar(q, 1)[0]?.alias[0]
    expect(primero('pan')).toBe('Pan francés')
    expect(primero('queso')).toBe('Queso fresco (campesino)')
    expect(primero('pavo')).toMatch(/^Pavo/)
    expect(primero('gaseosa')).toBe('Gaseosa de cola')
    expect(primero('mondongo')).toMatch(/mondongo/i)
    expect(primero('chontaduro')).toBe('Chontaduro cocido')
  })
})
