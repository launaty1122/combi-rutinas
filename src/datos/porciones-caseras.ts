import { normalizar } from '../logica/texto'
import type { Alimento, Porcion } from '../logica/tipos'

// Porciones caseras para TODOS los alimentos, por categoría y por forma (cocido, crudo, hoja, jugo, polvo…).
// Las porciones escritas a mano (porciones.ts, extras-usda.ts, preparados.ts) mandan: estas solo
// completan lo que falta. Son medidas aproximadas, como las de una cocina de casa.
//
// "1 porción" es lo que ocupa ese alimento en un plato normal: así "un plato de arroz con fríjol
// y remolacha" se arma con la porción de cada cosa, sin pensar en gramos.

const u = (nombre: string, gramos: number): Porcion => ({ nombre, gramos })

/** Peso de una unidad de fruta (la parte que se come), por palabra del nombre. */
const FRUTA_UNIDAD: [RegExp, string, number][] = [
  [/banana, pacova|banana, da terra/, '1 plátano', 200],
  [/banana/, '1 banano', 90],
  [/abacaxi/, '1 tajada', 75],
  [/ameixa(?!.*calda)/, '1 ciruela', 60],
  [/caqui/, '1 caqui', 110],
  [/carambola/, '1 carambolo', 130],
  [/figo(?!.*calda)/, '1 higo', 50],
  [/goiaba(?!.*doce)/, '1 guayaba', 170],
  [/kiwi/, '1 kiwi', 75],
  [/laranja(?!.*suco)/, '1 naranja', 180],
  [/\bmaca,/, '1 manzana', 150],
  [/mamao(?!.*doce)|mamão(?!.*doce)/, '1 tajada', 150],
  [/manga(?!.*polpa)/, '1 mango', 250],
  [/maracuja(?!.*(suco|polpa))/, '1 maracuyá', 45],
  [/melancia/, '1 tajada', 200],
  [/melao|melão/, '1 tajada', 150],
  [/mexerica|tangerina(?!.*suco)/, '1 mandarina', 130],
  [/nespera|nêspera/, '1 níspero', 30],
  [/pera|pêra/, '1 pera', 160],
  [/pessego(?!.*calda)|pêssego(?!.*calda)/, '1 durazno', 120],
  [/roma|romã/, '1 granada', 90],
  [/uva(?!.*suco)/, '1 racimo pequeño', 100],
  [/acerola(?!.*polpa)|jabuticaba|pitanga(?!.*polpa)|cajá|ciriguela|umbu(?!.*polpa)|jambolão|jamelao/, '1 puñado', 50],
  [/caju(?!.*(suco|polpa))/, '1 marañón', 100],
  [/limao|limão/, '1 limón', 60],
]

/** Verduras de hoja (se miden en tazas, pesan poco). */
const HOJAS = /alface|rucula|rúcula|agriao|agrião|couve(?!-flor)|espinafre|acelga|almeirao|almeirão|chicoria|chicória|mostarda|catalonha|serralha|taioba|caruru|repolho|bertalha/
/** Hierbas: se usan por cucharadas. */
const HIERBAS = /salsa|coentro|cebolinha|alfavaca|manjericao|manjericão|hortela|hortelã|alecrim|oregano|orégano|louro/
/** Tubérculos: van al plato como carbohidrato. */
const TUBERCULOS = /batata|mandioca|aipim|inhame|cara,|cará|mandioquinha|nhoque/
/** Verduras que se compran por unidad: [palabra, porción]. */
const VERDURA_UNIDAD: [RegExp, string, number][] = [
  [/pepino/, '1 pepino', 200],
  [/pimentao|pimentão/, '1 pimentón', 150],
  [/rabanete/, '1 rábano', 10],
  [/berinjela/, '1 berenjena', 250],
  [/abobrinha/, '1 calabacín', 200],
  [/beterraba/, '1 remolacha', 130],
  [/cenoura/, '1 zanahoria', 80],
  [/chuchu/, '1 guatila', 200],
  [/quiabo/, '1 quimbombó', 12],
  [/jilo|jiló/, '1 jiló', 30],
  [/batata/, '1 papa mediana', 150],
  [/mandioca/, '1 trozo', 100],
]

/** Porciones según la categoría y la forma del alimento. La primera es la más común. */
export function porcionesPorTipo(a: Pick<Alimento, 'nombre' | 'categoria' | 'liquido'>): Porcion[] {
  const n = normalizar(a.nombre)
  // El nombre se compara sin tildes: "Feijão" → "feijao".
  const tiene = (re: RegExp) => re.test(n)
  const cocido = tiene(/cozid|cocid|refogad|assad|grelhad|frit|sauté|saute|vapor|cooked|boiled|roasted|fried/)
  const unidad = (lista: [RegExp, string, number][]) => {
    const f = lista.find(([re]) => tiene(re))
    return f ? [u(f[1], f[2])] : []
  }

  // Líquidos y jugos, de cualquier categoría.
  if (a.liquido || tiene(/suco|bebida|refrigerante|infusao|infusão|caldo de cana|agua de coco|água de coco|leite, de (vaca|cabra)(?!.*\bpo\b)|fermentado/)) {
    if (tiene(/refrigerante|cerveja/)) return [u('1 lata', 350), u('1 vaso', 200)]
    if (tiene(/aguardente/)) return [u('1 trago', 50)]
    return [u('1 vaso', 200), u('1 taza', 240)]
  }
  // Polvos y harinas.
  if (tiene(/\bpo\b|, pó|farinha|fuba|fubá|fecula|fécula|amido|polvilho|creme de (arroz|milho)|mistura para|achocolatado|capuccino|fermento|gelatina/)) {
    return [u('1 cucharada', 10), u('1 cucharadita', 4), u('1 taza', 120)]
  }

  switch (a.categoria) {
    case 'granos':
      if (tiene(/biscoito|bolacha/)) return [u('1 galleta', 8), u('1 paquete pequeño', 30)]
      if (tiene(/\bpao\b|pão|torrada|rosca/)) return [u('1 tajada', 25), u('1 pan', 50)]
      if (tiene(/cereais|cereal|flocos|granola/)) return [u('1 taza', 30), u('½ taza', 15)]
      if (tiene(/pipoca/)) return [u('1 taza', 10), u('1 paquete', 50)]
      if (tiene(/pamonha|curau|canjica, com|mingau/)) return [u('1 porción', 150), u('1 taza', 200)]
      if (cocido || tiene(/polenta|lasanha|instantaneo|instantâneo/))
        return [u('1 porción', 150), u('1 cucharada', 25), u('1 taza', 160), u('1 plato', 250)]
      if (tiene(/milho, verde/)) return [u('1 mazorca', 100), u('½ taza', 80)]
      return [u('¼ taza', 45), u('1 taza', 185), u('1 porción (cruda)', 50)]

    case 'legumbres':
      if (tiene(/pacoca|paçoca/)) return [u('1 paçoca', 20)]
      if (tiene(/pe-de-moleque|pé-de-moleque/)) return [u('1 unidad', 25)]
      if (tiene(/tremoco|tremoço/)) return [u('1 puñado', 30)]
      if (tiene(/ervilha|vagem/)) return [u('1 porción', 80), u('½ taza', 80), u('1 cucharada', 15)]
      if (cocido || tiene(/enlatad|conserva/)) return [u('1 cucharón', 90), u('1 porción', 90), u('1 taza', 170), u('1 cucharada', 17)]
      return [u('¼ taza', 45), u('1 taza', 190), u('1 porción (cruda)', 40)]

    case 'verduras':
      if (tiene(HIERBAS)) return [u('1 cucharada', 4), u('1 puñado', 10)]
      if (tiene(/extrato|massa de tomate|pasta de tomate/)) return [u('1 cucharada', 16)]
      if (tiene(/molho|pure|purê/)) return [u('1 cucharada', 15), u('¼ taza', 60)]
      if (tiene(/palmito/)) return [u('1 palmito', 40), u('1 porción', 60)]
      if (tiene(TUBERCULOS)) return [...unidad(VERDURA_UNIDAD), u('1 porción', 130), u('1 taza', 150)]
      if (tiene(HOJAS)) {
        if (cocido) return [u('1 porción', 80), u('1 taza', 150)]
        return [u('1 porción', 40), u('1 taza', 40), u('1 plato de ensalada', 80)]
      }
      if (cocido) return [u('1 porción', 80), u('1 taza', 150), u('1 cucharada', 20)]
      return [...unidad(VERDURA_UNIDAD), u('1 porción', 60), u('1 taza picada', 130), u('1 cucharada', 10)]

    case 'frutas':
      if (tiene(/polpa/)) return [u('1 paquete', 100), u('1 porción', 100)]
      if (tiene(/calda|doce|cristalizad|em barra/)) return [u('1 porción', 50), u('1 cucharada', 20)]
      return [...unidad(FRUTA_UNIDAD), u('1 porción', 120), u('1 taza picada', 150)]

    case 'proteinas':
      if (tiene(/tablete/)) return [u('1 cubo', 10)]
      if (tiene(/almondega|almôndega/)) return [u('1 albóndiga', 30), u('1 porción', 120)]
      if (tiene(/apresuntado|mortadela|salame|presunto|peito de peru/)) return [u('1 tajada', 15), u('1 porción', 45)]
      if (tiene(/linguica|lingüiça|salsicha/)) return [u('1 unidad', 60), u('1 porción', 100)]
      if (tiene(/camarao|camarão|caranguejo|siri/)) return [u('1 porción', 100), u('1 taza', 140)]
      if (tiene(/frango, asa/)) return [u('1 alita', 35), u('1 porción', 105)]
      if (tiene(/frango, (coxa|sobrecoxa)/)) return [u('1 presa', 100), u('1 porción', 100)]
      if (tiene(/sardinha/)) return [u('1 sardina', 30), u('1 porción', 90)]
      if (tiene(/figado|fígado|coracao|coração|bucho|lingua|língua|rim/)) return [u('1 porción', 100)]
      return [u('1 porción', 100), u('1 filete', 120)]

    case 'lacteos':
      if (tiene(/iogurte|bebida lactea|bebida láctea/)) return [u('1 vaso', 170), u('1 porción', 170)]
      if (tiene(/petit suisse/)) return [u('1 potecito', 45)]
      if (tiene(/condensado|creme de leite|chantilly|requeijao|requeijão/)) return [u('1 cucharada', 15)]
      if (tiene(/queijo/)) return [u('1 tajada', 25), u('1 porción', 30)]
      return [u('1 vaso', 200), u('1 taza', 240)]

    case 'bebidas':
      return [u('1 vaso', 200), u('1 taza', 240)]

    case 'semillas':
      if (tiene(/coco/)) return [u('1 porción', 50), u('1 cucharada', 8)]
      if (tiene(/pinhao|pinhão|pupunha/)) return [u('1 porción', 50)]
      return [u('1 cucharada', 10), u('1 puñado', 30)]

    case 'grasas':
      return [u('1 cucharada', 13), u('1 cucharadita', 4.5)]

    case 'dulces':
      if (tiene(/chocolate/)) return [u('1 cuadrito', 5), u('1 barra pequeña', 25)]
      if (tiene(/acucar|açúcar|glicose|melado|mel\b/)) return [u('1 cucharadita', 5), u('1 cucharada', 12)]
      if (tiene(/geleia|geléia|marmelada|goiabada|doce de leite|cremoso|rapadura/)) return [u('1 cucharada', 20), u('1 porción', 40)]
      return [u('1 unidad', 30), u('1 porción', 40)]

    case 'otros':
      if (tiene(/azeitona/)) return [u('1 aceituna', 4), u('1 porción', 20)]
      if (tiene(/maionese|catchup|ketchup|mostarda|molho/)) return [u('1 cucharada', 15)]
      if (tiene(/cafe|café/)) return [u('1 cucharada', 6)]
      if (tiene(/tempero|sal\b/)) return [u('1 cucharadita', 5)]
      return [u('1 cucharada', 10)]

    case 'preparados':
      return [u('1 porción', 150), u('1 plato', 250)]
  }
  return [u('1 porción', 100)]
}

/** Lo que ocupa un alimento en un plato (para "un plato de arroz con fríjol y ensalada"). */
export function porcionEnPlato(a: Pick<Alimento, 'porciones' | 'categoria'>): Porcion | undefined {
  const p0 = a.porciones[0]
  // Si se cuenta por unidades ("1 huevo", "1 arepa", "1 banano"), en el plato va una unidad.
  // Las verduras no: en un plato va un poco de remolacha, no una remolacha entera.
  const esMedida = (p: Porcion) => /^(1|½|¼) (taza|cucharad|vaso|punado|tajada|porcion|plato|lata|paquete|trago|cucharon)/.test(normalizar(p.nombre))
  if (p0 && !esMedida(p0) && a.categoria !== 'verduras') return p0
  return a.porciones.find((p) => /^1 porcion$/.test(normalizar(p.nombre))) ?? p0
}

/**
 * Completa las porciones de un alimento: si no tiene, recibe las de su tipo;
 * si tiene pero le falta "1 porción", se la agrega al final (para armar platos).
 */
export function completarPorciones(a: Alimento): Alimento {
  const tipo = porcionesPorTipo(a)
  if (a.porciones.length === 0) return { ...a, porciones: tipo }
  const tienePorcion = a.porciones.some((p) => /^1 porcion/.test(normalizar(p.nombre)))
  const deTipo = tipo.find((p) => /^1 porcion$/.test(normalizar(p.nombre)))
  if (tienePorcion || !deTipo) return a
  return { ...a, porciones: [...a.porciones, deTipo] }
}
