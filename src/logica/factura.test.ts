import { describe, expect, it } from 'vitest'
import { consultasPara, elegirAlimento, parsearFactura } from './factura'

// Como sale de una foto de un cupom fiscal brasileño (con los errores típicos de lectura).
const CUPOM = `SUPERMERCADO BOM PRECO LTDA
CNPJ: 12.345.678/0001-90
RUA DAS FLORES, 123
CUPOM FISCAL ELETRONICO - SAT
ITEM CODIGO DESCRICAO QTD UN VL UNIT VL ITEM
001 7891234567890 ARROZ TIO JOAO TIPO 1 1KG 1 UN X 6,99 6,99
002 7896006711117 FEIJAO CARIOCA 1KG 2 UN X 8,49 16,98
003 2000123 BANANA PRATA 0,856 KG X 5,99 5,13
004 7891000100103 LEITE INTEGRAL 1L 6 UN X 4,79 28,74
005 7894900011517 OVOS BRANCOS C/12 1 UN X 12,90 12,90 F
TOTAL R$ 70,74
CARTAO DEBITO 70,74
Tributos aprox. (Lei 12.741) R$ 9,12`

describe('leer una factura', () => {
  const lineas = parsearFactura(CUPOM)

  it('encuentra solo los productos, sin totales ni datos de la tienda', () => {
    expect(lineas.map((l) => l.descripcion)).toEqual(['arroz tio joao tipo', 'feijao carioca', 'banana prata', 'leite integral', 'ovos brancos'])
  })

  it('entiende el tamaño del paquete y cuántos llevaste', () => {
    expect(lineas[0]).toMatchObject({ gramos: 1000, unidades: 1, precio: 6.99 })
    expect(lineas[1]).toMatchObject({ gramos: 2000, unidades: 2, precio: 16.98 }) // 2 bolsas de 1 kg
    expect(lineas[3]).toMatchObject({ gramos: 6000, unidades: 6 }) // 6 litros
  })

  it('entiende lo que se pesa en la caja', () => {
    expect(lineas[2]).toMatchObject({ gramos: 856, precio: 5.13 })
  })

  it('si no dice el peso, deja que lo elijas', () => {
    expect(lineas[4].gramos).toBeUndefined()
    expect(lineas[4].unidades).toBe(1)
  })

  it('prueba con menos palabras para las abreviaturas', () => {
    expect(consultasPara('arroz tio joao tipo')).toEqual(['arroz tio joao tipo', 'arroz tio joao', 'arroz tio', 'arroz'])
  })
})

describe('elegir el alimento de cada línea', () => {
  const base = [
    { id: 'arroz-cocido', nombre: 'Arroz, tipo 1, cozido', alias: ['Arroz blanco cocido'] },
    { id: 'arroz-crudo', nombre: 'Arroz, tipo 1, cru', alias: ['Arroz blanco crudo'] },
    { id: 'huevo', nombre: 'Ovo, de galinha, inteiro, cru', alias: ['Huevo'] },
  ]
  // Un buscador "torpe" como el real: devuelve cosas parecidas aunque no sean.
  const buscar = (q: string) => (q.includes('ovo') ? [base[0], base[2]] : [base[0], base[1]])

  it('prefiere la versión cruda, que es la que se compra', () => {
    expect(elegirAlimento('arroz branco tipo', buscar)?.id).toBe('arroz-crudo')
  })

  it('no confunde huevos con arroz blanco', () => {
    expect(elegirAlimento('ovos brancos', buscar)?.id).toBe('huevo')
  })

  it('si nada contiene la palabra, no inventa', () => {
    expect(elegirAlimento('detergente liquido', () => base)).toBeUndefined()
  })
})

describe('números mal leídos en la foto', () => {
  it('corrige el peso con el total y el precio del kilo', () => {
    const [l] = parsearFactura('003 2000123 BANANA PRATA 09,856 KG X 5,99 5,13')
    expect(l.gramos).toBe(856)
  })
  it('corrige las unidades con el total', () => {
    const [l] = parsearFactura('002 789 FEIJAO CARIOCA 1KG 7 UN X 8,49 16,98') // el 2 se leyó como 7
    expect(l).toMatchObject({ unidades: 2, gramos: 2000 })
  })
})
