import { normalizar } from './texto'

/**
 * Leer una factura (cupom fiscal) a partir del texto que sale de la foto.
 * La lectura de fotos se equivoca a menudo: por eso esto solo PROPONE líneas,
 * y siempre las revisas antes de que entren a la alacena.
 */
export interface LineaFactura {
  /** Lo que dice la factura, tal cual (para que reconozcas la línea). */
  original: string
  /** La descripción limpia, para buscar el alimento ("feijao carioca"). */
  descripcion: string
  /** Gramos (o ml) si la factura los dice: "1KG", "500G", "0,456 KG". */
  gramos?: number
  /** Unidades compradas ("2 UN"). */
  unidades: number
  /** Precio total de la línea. */
  precio?: number
}

// Líneas que no son productos: totales, pagos, datos de la tienda…
const NO_PRODUCTO =
  /\b(total|subtotal|sub total|troco|dinheiro|cartao|credito|debito|desconto|tributos?|icms|cnpj|cpf|nfc|cupom|consumidor|caixa|operador|valor|pagar|pago|ibpt|chave|protocolo|endereco|rua|avenida|tel|telefone|www|qtd|codigo|descricao|item|data|hora|sat|nit|iva|factura|cambio|efectivo|tarjeta|gracias|obrigad[oa]|vuelto|recibo)\b/

const PRECIO_FINAL = /(\d{1,5}[.,]\d{2})\s*[a-z*]?\s*$/i
const TAMANO = /(\d+(?:[.,]\d+)?)\s*(kg|kgs|g|gr|grs|l|lt|lts|ml)\b/i

const num = (t: string) => Number(t.replace(',', '.'))

/** Convierte el texto de la foto en líneas de productos. */
export function parsearFactura(texto: string): LineaFactura[] {
  const lineas: LineaFactura[] = []
  for (const cruda of texto.split(/\r?\n/)) {
    const original = cruda.replace(/\s+/g, ' ').trim()
    const t = normalizar(original)
    if (t.length < 4 || NO_PRODUCTO.test(t)) continue

    const precio = original.match(PRECIO_FINAL)
    // Sin precio al final casi nunca es un producto (encabezados, direcciones).
    if (!precio) continue

    let resto = original.slice(0, precio.index).trim()
    let gramos: number | undefined
    let unidades = 1

    // Pesados en la caja: "0,456 KG X 12,99"
    const total = num(precio[1])
    const pesado = resto.match(/(\d+[.,]\d+)\s*kg\s*x\s*(\d+[.,]\d{2})/i)
    if (pesado) {
      // La foto a veces lee mal un número ("09,856" en vez de "0,856"). El total dividido por
      // el precio del kilo dice el peso real: si no cuadra, se confía en esa cuenta.
      const leido = num(pesado[1])
      const porPrecio = num(pesado[2]) > 0 ? total / num(pesado[2]) : leido
      const kg = Math.abs(leido - porPrecio) > porPrecio * 0.05 ? porPrecio : leido
      gramos = Math.round(kg * 1000)
      resto = resto.replace(pesado[0], ' ')
    }
    // Cantidad de unidades: "2 UN X 3,49" (también se revisa con el total).
    const un = resto.match(/(\d+(?:[.,]\d+)?)\s*(un|und|unid|pc|pct)\b(?:\s*x\s*(\d+[.,]\d{2}))?/i)
    if (un) {
      const leidas = Math.max(1, Math.round(num(un[1])))
      const porPrecio = un[3] && num(un[3]) > 0 ? Math.round(total / num(un[3])) : leidas
      unidades = porPrecio >= 1 && porPrecio !== leidas ? porPrecio : leidas
      resto = resto.replace(un[0], ' ')
    }
    // Tamaño del paquete en la descripción: "ARROZ TIO JOAO 1KG"
    const tam = resto.match(TAMANO)
    if (tam && gramos === undefined) {
      const v = num(tam[1])
      const unidad = tam[2].toLowerCase()
      gramos = Math.round((unidad.startsWith('k') || unidad.startsWith('l') ? v * 1000 : v) * unidades)
    }
    if (tam) resto = resto.replace(tam[0], ' ')

    const descripcion = normalizar(resto)
      .replace(/\bx\s*\d+[.,]?\d*/g, ' ') // "x 3,49"
      .replace(/[^a-z ]/g, ' ') // códigos de barras, números y signos
      .replace(/\b[a-z]\b/g, ' ') // letras sueltas
      .replace(/\s+/g, ' ')
      .trim()
    if (!/[a-z]{3}/.test(descripcion)) continue

    lineas.push({ original, descripcion, gramos, unidades, precio: total })
  }
  return lineas
}

/**
 * Las facturas abrevian ("FEIJ CARIOCA", "LTE INTEG"): se prueba la descripción completa y,
 * si no aparece nada, con menos palabras. Devuelve la mejor consulta para el buscador.
 */
export function consultasPara(descripcion: string): string[] {
  const palabras = descripcion.split(' ').filter((p) => p.length >= 3)
  const consultas: string[] = []
  for (let n = palabras.length; n >= 1; n--) consultas.push(palabras.slice(0, n).join(' '))
  return consultas
}

/** Lo justo de un alimento para buscarlo y compararlo (nombre original y nombres en español). */
interface Candidato {
  id: string
  nombre: string
  alias: string[]
}

/**
 * Elige el alimento para una línea de la factura.
 * - El resultado tiene que contener la primera palabra (así "ovos brancos" no termina en "arroz blanco").
 * - En el súper se compra crudo o seco: entre los parecidos, se prefiere esa versión antes que la cocida.
 */
export function elegirAlimento<A extends Candidato>(descripcion: string, buscar: (q: string, limite?: number) => A[]): A | undefined {
  const raiz = (p: string) => p.slice(0, Math.max(3, p.length - 1))
  for (const q of consultasPara(descripcion)) {
    const clave = raiz(q.split(' ')[0])
    const texto = (a: A) => normalizar(`${a.nombre} ${a.alias.join(' ')}`)
    const candidatos = buscar(q, 8).filter((a) => texto(a).includes(clave))
    if (candidatos.length === 0) continue
    const crudo = candidatos.find((a) => /\b(cru|crua|crudo|cruda|seco|seca)\b/.test(texto(a)))
    const cocido = /\b(cozid|cocid|cocinad|frit)/
    return crudo ?? candidatos.find((a) => !cocido.test(texto(a))) ?? candidatos[0]
  }
  return undefined
}
