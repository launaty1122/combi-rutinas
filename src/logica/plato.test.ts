import { describe, expect, it } from 'vitest'
import { nutrientesVacios } from './nutricion'
import { consejoPlato, platoDe, sugerir } from './plato'
import type { Alimento, CategoriaAlimento, Receta } from './tipos'

const alimento = (id: string, categoria: CategoriaAlimento, fibra: number, proteina: number, porcion = 100): Alimento => ({
  id,
  nombre: id,
  alias: [],
  categoria,
  fuente: 'personal',
  n: { ...nutrientesVacios(), kcal: 100, fibra, proteina },
  porciones: [{ nombre: `1 porción de ${id}`, gramos: porcion }],
})
const alimentos = new Map(
  [
    alimento('brocoli', 'verduras', 3, 3),
    alimento('pollo', 'proteinas', 0, 30),
    alimento('arroz', 'granos', 1, 3),
    alimento('avena', 'granos', 10, 13, 40),
    alimento('banano', 'frutas', 2.6, 1, 120),
    alimento('sal', 'otros', 0, 0),
  ].map((a) => [a.id, a]),
)
const batido: Receta = {
  id: 'batido',
  nombre: 'Batido de avena y banano',
  porciones: 1,
  minutos: 5,
  ingredientes: [
    { alimentoId: 'avena', gramos: 40, texto: '' },
    { alimentoId: 'banano', gramos: 120, texto: '' },
  ],
  pasos: [],
  ficha: '',
  etiquetas: [],
}

describe('el plato equilibrado', () => {
  it('llena cada parte según lo que comiste, también desarmando recetas', () => {
    const p = platoDe(
      [
        { tipo: 'alimento', alimentoId: 'pollo', gramos: 90 },
        { tipo: 'alimento', alimentoId: 'arroz', gramos: 50 },
        { tipo: 'receta', recetaId: 'batido', porciones: 1 },
      ],
      alimentos,
      new Map([['batido', batido]]),
    )
    expect(p.proteina).toBe(1)
    expect(p.carbohidrato).toBe(1) // 50 g de arroz + 40 g de avena del batido
    expect(p.vegetal).toBeCloseTo(0.8) // 120 g de banano
  })

  it('dice amablemente lo que le falta, solo en almuerzo y cena', () => {
    const soloPollo = { vegetal: 0, proteina: 1, carbohidrato: 0 }
    expect(consejoPlato(soloPollo, 'almuerzo')).toBe('Le sumaría verdura o fruta y un carbohidrato')
    expect(consejoPlato({ vegetal: 1, proteina: 1, carbohidrato: 1 }, 'cena')).toBe('Plato equilibrado')
    expect(consejoPlato(soloPollo, 'desayuno')).toBeNull()
  })
})

describe('sugerencia con lo que hay en casa', () => {
  const base = {
    metas: { proteina: 100, fibra: 25 },
    hora: 17,
    basicos: new Set(['sal']),
    recetas: [batido],
    alimentos,
  }

  it('si falta fibra, propone una receta que puedes hacer ya y un alimento que tienes', () => {
    const s = sugerir({
      ...base,
      llevas: { proteina: 90, fibra: 8 },
      alacena: [
        { id: '1', alimentoId: 'avena', gramos: 500 },
        { id: '2', alimentoId: 'banano', gramos: 300 },
      ],
    })
    expect(s?.nutriente).toBe('fibra')
    expect(s?.falta).toBe(17)
    expect(s?.receta?.receta.nombre).toBe('Batido de avena y banano')
    expect(s?.alimento?.alimento.id).toBe('avena') // 4 g por porción, más que el banano
  })

  it('no sugiere recetas a las que les falta algo, ni nada antes de la tarde', () => {
    const datos = { ...base, llevas: { proteina: 90, fibra: 8 }, alacena: [{ id: '1', alimentoId: 'banano', gramos: 300 }] }
    expect(sugerir(datos)?.receta).toBeUndefined()
    expect(sugerir({ ...datos, hora: 10 })).toBeNull()
  })

  it('si vas bien, no dice nada', () => {
    expect(sugerir({ ...base, llevas: { proteina: 95, fibra: 24 }, alacena: [{ id: '1', alimentoId: 'avena', gramos: 500 }] })).toBeNull()
  })
})

describe('día con pastilla (poco apetito)', () => {
  const sinHambre: Receta = { ...batido, id: 'cacao', nombre: 'Batido para días sin hambre', etiquetas: ['tipo:batido', 'batido:sin-hambre'] }
  const omelete: Receta = { ...batido, id: 'omelete', nombre: 'Omelete', ingredientes: [{ alimentoId: 'pollo', gramos: 100, texto: '' }], etiquetas: [] }
  const alacena = [
    { id: '1', alimentoId: 'avena', gramos: 500 },
    { id: '2', alimentoId: 'banano', gramos: 300 },
    { id: '3', alimentoId: 'pollo', gramos: 300 },
  ]

  it('no le pide nada al plato', () => {
    expect(consejoPlato({ vegetal: 0, proteina: 0, carbohidrato: 1 }, 'almuerzo', true)).toBe('Hoy cualquier cosa cuenta')
  })

  it('sugiere desde el mediodía, primero proteína y primero lo fácil de tomar', () => {
    const s = sugerir({
      metas: { proteina: 100, fibra: 25 },
      llevas: { proteina: 10, fibra: 2 },
      hora: 12,
      pocoApetito: true,
      basicos: new Set(),
      recetas: [omelete, sinHambre],
      alimentos,
      alacena,
    })
    expect(s?.nutriente).toBe('proteina')
    expect(s?.receta?.receta.id).toBe('cacao') // aporta menos que el omelete, pero se toma sin hambre
  })
})
