import { describe, expect, it } from 'vitest'
import { ALIMENTOS_BASE } from '../datos/alimentos'
import { platoDe } from './plato'
import { crearAlimentoPersonal, valoresDe } from './personales'

const porId = new Map(ALIMENTOS_BASE.map((a) => [a.id, a]))

describe('alimento "parecido a…"', () => {
  it('copia todos los nutrientes y las partes del plato del parecido', () => {
    const arepa = porId.get('prep-arepa-queso')!
    const mia = crearAlimentoPersonal(
      { nombre: 'Arepa de la esquina', categoria: arepa.categoria, gramosBase: 100, valores: valoresDe(arepa), porciones: arepa.porciones, liquido: false, partes: arepa.partes },
      'p-1',
    )
    expect(mia.n).toEqual(arepa.n)
    expect(mia.porciones).toEqual(arepa.porciones)
    expect(mia.partes).toEqual(arepa.partes)
    expect(mia.fuente).toBe('personal')
    // En el plato cuenta igual que la arepa de la base.
    const g = (a: typeof arepa) => platoDe([{ tipo: 'alimento', alimentoId: a.id, gramos: 120 }], new Map([[a.id, a]]), new Map())
    expect(g(mia)).toEqual(g(arepa))
  })

  it('un vacío sigue siendo "sin dato", no 0', () => {
    const v = valoresDe({ n: { ...porId.get('taco-3')!.n, sodio: null } })
    expect(v.sodio).toBe('')
  })
})
