import type { Partes, Porcion } from '../logica/tipos'

// Comidas ya hechas: lo que compras en la calle, en la panadería o en el restaurante,
// o lo que alguien más cocinó. No es tu receta: es "una arepa con queso", "una coxinha", "un prato feito".
//
// Dos clases:
// 1) PREPARADOS: alimentos que ya están en las tablas (TACO o USDA), con nombre en español,
//    porciones por unidad o por plato y qué partes del plato equilibrado llenan.
// 2) ARMADOS: comidas típicas que ninguna tabla trae. Sus nutrientes se calculan
//    con los ingredientes de una versión típica (de la base). Son aproximados.
//
// "partes": qué fracción de su peso cuenta como vegetal, proteína o carbohidrato en el plato.

const u = (nombre: string, gramos: number): Porcion => ({ nombre, gramos })

export interface Preparado {
  /** Nombres en español. Si ya tenía alguno, se mantiene el que se muestra y estos sirven para buscar. */
  alias?: string[]
  /** Si viene, reemplaza las porciones que tenía. */
  porciones?: Porcion[]
  partes: Partes
  /** Para sacarlo de "verduras" o "proteínas" y dejarlo en Preparados. */
  aPreparados?: boolean
}

const C = (c: number, p = 0, v = 0): Partes => ({ carbohidrato: c, proteina: p, vegetal: v })

/** Alimentos de las tablas, por id. */
export const PREPARADOS: Record<string, Preparado> = {
  // ——— Platos brasileños (TACO) ———
  'taco-525': { alias: ['Acarajé'], porciones: [u('1 acarajé', 100)], partes: C(0.2, 0.5) },
  'taco-526': { alias: ['Arroz carreteiro (arroz con carne seca)'], porciones: [u('1 plato', 250)], partes: C(0.7, 0.25) },
  'taco-527': { alias: ['Baião de dois (arroz con fríjol)', 'baiao de dois'], porciones: [u('1 plato', 250)], partes: C(0.5, 0.4) },
  'taco-528': { alias: ['Barreado (carne guisada)'], porciones: [u('1 porción', 150)], partes: C(0, 0.9) },
  'taco-529': { alias: ['Bistec a caballo (con huevo)', 'bife a cavalo', 'carne con huevo'], porciones: [u('1 porción', 200)], partes: C(0, 0.9) },
  'taco-530': { alias: ['Bolitas de arroz', 'bolinho de arroz'], porciones: [u('1 bolita', 30)], partes: C(0.8, 0.1) },
  'taco-531': { alias: ['Camarones a la bahiana', 'camarão à baiana'], porciones: [u('1 porción', 200)], partes: C(0, 0.6, 0.2) },
  'taco-532': { alias: ['Rollitos de repollo con carne', 'charuto de repolho'], porciones: [u('1 rollito', 80)], partes: C(0.1, 0.3, 0.5) },
  'taco-533': { alias: ['Cuscuz de maíz (nordestino)', 'cuscuz', 'cuscuz nordestino', 'cuscús de maíz'], porciones: [u('1 tajada', 100), u('1 plato', 150)], partes: C(1) },
  'taco-534': { alias: ['Cuscuz paulista'], porciones: [u('1 tajada', 120)], partes: C(0.6, 0.2, 0.1) },
  'taco-535': { alias: ['Salsa cuxá'], porciones: [u('1 cucharada', 20)], partes: C(0, 0, 0.5) },
  'taco-536': { alias: ['Mondongo (dobradinha)', 'dobradinha', 'mondongo', 'callos'], porciones: [u('1 plato', 300)], partes: C(0, 0.6, 0.2) },
  'taco-537': { alias: ['Strogonoff de carne', 'estrogonofe de carne', 'estrogonofe'], porciones: [u('1 porción', 150)], partes: C(0, 0.7) },
  'taco-538': { alias: ['Strogonoff de pollo', 'estrogonofe de frango', 'strogonoff'], porciones: [u('1 porción', 150)], partes: C(0, 0.7) },
  'taco-539': { porciones: [u('1 porción', 150), u('1 cucharada', 25)], partes: C(0.3, 0.5) },
  'taco-540': { alias: ['Feijoada'], porciones: [u('1 cucharón', 150), u('1 plato', 300)], partes: C(0, 0.7) },
  'taco-541': { alias: ['Pollo con cúrcuma', 'frango com açafrão'], porciones: [u('1 presa', 120)], partes: C(0, 0.9) },
  'taco-542': { alias: ['Pasta a la boloñesa', 'espagueti a la boloñesa', 'macarrão à bolonhesa'], porciones: [u('1 plato', 250)], partes: C(0.6, 0.3) },
  'taco-543': { alias: ['Maniçoba'], porciones: [u('1 plato', 250)], partes: C(0, 0.5, 0.4) },
  'taco-544': { alias: ['Puré de ahuyama (quibebe)', 'quibebe', 'puré de calabaza'], porciones: [u('1 porción', 120)], partes: C(0, 0, 0.9) },
  'taco-545': { alias: ['Ensalada rusa (con mayonesa)', 'salada de maionese', 'ensalada de papa'], porciones: [u('1 porción', 100)], partes: C(0.5, 0, 0.3) },
  'taco-546': { alias: ['Verduras al vapor', 'legumes no vapor', 'verduras cocidas'], porciones: [u('1 porción', 100), u('1 taza', 150)], partes: C(0, 0, 1) },
  'taco-547': { alias: ['Salpicón de pollo', 'salpicão'], porciones: [u('1 porción', 120)], partes: C(0.1, 0.5, 0.3) },
  'taco-548': { alias: ['Sarapatel'], porciones: [u('1 porción', 150)], partes: C(0, 0.9) },
  'taco-549': { alias: ['Tabulé', 'tabule'], porciones: [u('1 porción', 100)], partes: C(0.3, 0, 0.6) },
  'taco-550': { alias: ['Tacacá'], porciones: [u('1 cuia', 300)], partes: C(0.1, 0.2, 0.3) },
  'taco-551': { alias: ['Tapioca con mantequilla', 'tapioca'], porciones: [u('1 tapioca', 90)], partes: C(0.9) },
  'taco-552': { alias: ['Tucupí con ají', 'tucupi'], porciones: [u('1 cucharada', 15)], partes: C(0, 0, 0.3) },
  'taco-553': { alias: ['Vaca atolada (costilla con yuca)', 'costilla con yuca'], porciones: [u('1 plato', 300)], partes: C(0.4, 0.5) },
  'taco-554': { alias: ['Vatapá'], porciones: [u('1 porción', 150)], partes: C(0.4, 0.3) },
  'taco-555': { alias: ['Virado a la paulista', 'virado à paulista'], porciones: [u('1 plato', 400)], partes: C(0.4, 0.5, 0.1) },
  'taco-556': { alias: ['Yakisoba'], porciones: [u('1 plato', 300)], partes: C(0.5, 0.2, 0.3) },

  // ——— De panadería y de calle (TACO) ———
  'taco-56': { alias: ['Pastel de carne frito', 'pastel de carne', 'pastel', 'pastel de feria'], porciones: [u('1 pastel', 90)], partes: C(0.6, 0.25) },
  'taco-58': { alias: ['Pastel de queso frito', 'pastel de queijo', 'pastel de queso'], porciones: [u('1 pastel', 90)], partes: C(0.6, 0.3) },
  'taco-386': { porciones: [u('1 coxinha', 70), u('1 coxinha pequeña', 25)], partes: C(0.6, 0.3), aPreparados: true },
  'taco-389': { alias: ['Empanadita de pollo (empada)', 'empada', 'empadinha', 'empada de frango'], porciones: [u('1 empada', 50)], partes: C(0.6, 0.25), aPreparados: true },
  'taco-442': { alias: ['Quibbe frito', 'quibe', 'kibe', 'quibe frito', 'kibbeh'], porciones: [u('1 quibe', 70)], partes: C(0.4, 0.5), aPreparados: true },
  'taco-440': { alias: ['Quibbe al horno', 'quibe assado', 'kibe assado'], porciones: [u('1 porción', 120)], partes: C(0.4, 0.5), aPreparados: true },
  'taco-140': { porciones: [u('1 pandebono', 50), u('1 pão de queijo mediano', 40), u('1 pão de queijo pequeño', 20)], partes: C(0.7, 0.2), aPreparados: true },
  'taco-131': { alias: ['Farofa', 'farofa temperada', 'harina de yuca tostada'], porciones: [u('1 cucharada', 10), u('¼ taza', 35)], partes: C(0.9), aPreparados: true },
  'taco-132': { porciones: [u('1 porción', 100), u('1 trozo', 40)], partes: C(1), aPreparados: true },
  'taco-93': { porciones: [u('1 porción', 100), u('1 puñado', 40)], partes: C(1), aPreparados: true },
  'taco-90': { alias: ['Papas de paquete', 'papas fritas de paquete', 'chips', 'batata chips', 'papitas'], porciones: [u('1 paquete pequeño', 30)], partes: C(1), aPreparados: true },
  'taco-99': { alias: ['Rosquitas de almidón (biscoito de polvilho)', 'biscoito de polvilho', 'rosquitas', 'galletas de almidón'], porciones: [u('1 puñado', 15)], partes: C(1), aPreparados: true },
  'taco-484': { porciones: [u('1 omelet', 120)], partes: C(0, 1), aPreparados: true },
  'taco-16': { alias: ['Torta de chocolate', 'bizcocho de chocolate', 'ponqué de chocolate', 'bolo de chocolate'], porciones: [u('1 tajada', 60)], partes: C(0) },
  'taco-17': { alias: ['Torta de coco', 'bolo de coco'], porciones: [u('1 tajada', 60)], partes: C(0) },
  'taco-18': { alias: ['Torta de maíz', 'bolo de milho', 'ponqué de maíz'], porciones: [u('1 tajada', 60)], partes: C(0) },
  'taco-15': { alias: ['Torta de yuca', 'bolo de aipim', 'bolo de mandioca'], porciones: [u('1 tajada', 60)], partes: C(0) },

  // ——— Comida rápida (USDA): solo sus partes del plato ———
  'usda-170317': { porciones: [u('1 tajada', 107)], partes: C(0.5, 0.3, 0.05) },
  'usda-172095': { porciones: [u('1 tajada', 110)], partes: C(0.5, 0.35) },
  'usda-170694': { alias: ['x-burger'], partes: C(0.4, 0.45, 0.05) },
  'usda-173317': { alias: ['x-salada', 'x-tudo'], partes: C(0.35, 0.4, 0.15) },
  'usda-170698': { partes: C(1) },
  'usda-170725': { partes: C(0.3, 0.7) },
  'usda-170346': { partes: C(0.2, 0.8) },
  'usda-172039': { partes: C(0.5, 0.4) },
  'usda-167658': { partes: C(0.4, 0.4, 0.1) },
  'usda-167660': { partes: C(0.6, 0.3) },
  'usda-167664': { partes: C(0.7, 0.1) },
  'usda-168555': { partes: C(0.9) },
  'usda-172455': { partes: C(0.2, 0.6) },
  'usda-174289': { partes: C(0.1, 0.6) },

  // ——— Tubérculos y plátano: en el plato son carbohidrato, no verdura ———
  // Siguen en su categoría de la alacena; solo cambia la parte del plato que llenan.
  'taco-88': { partes: C(1) },
  'taco-89': { partes: C(1) },
  'taco-91': { partes: C(1) },
  'taco-92': { partes: C(1) },
  'taco-94': { partes: C(1) },
  'taco-102': { partes: C(1) },
  'taco-103': { partes: C(1) },
  'taco-126': { partes: C(1) },
  'taco-129': { partes: C(1) },
  'taco-130': { partes: C(1) },
  'taco-175': { partes: C(1) },
  'usda-168200': { partes: C(1) },
  'usda-168199': { partes: C(1) },
  'usda-169131': { partes: C(1) },
  'usda-169999': { partes: C(1) },
}

export interface Armado {
  id: string
  alias: string[]
  porciones: Porcion[]
  partes: Partes
  /** Ingredientes de una versión típica: [id del alimento, gramos]. */
  ingredientes: [string, number][]
  /** Peso de lo que queda hecho (con el agua o el caldo). Si no viene, la suma de los ingredientes. */
  pesoFinal?: number
}

/** Comidas típicas que no trae ninguna tabla, armadas con sus ingredientes. */
export const ARMADOS: Armado[] = [
  // ——— Colombianas ———
  {
    id: 'prep-arepa-queso',
    alias: ['Arepa con queso', 'arepa de queso', 'arepa asada con queso', 'arepa rellena de queso'],
    porciones: [u('1 arepa', 120)],
    partes: C(0.6, 0.25),
    ingredientes: [['usda-168922', 40], ['taco-461', 30], ['taco-261', 5]],
    pesoFinal: 120,
  },
  {
    id: 'prep-arepa-mantequilla',
    alias: ['Arepa con mantequilla', 'arepa asada', 'arepa sola'],
    porciones: [u('1 arepa', 90)],
    partes: C(0.9),
    ingredientes: [['usda-168922', 40], ['taco-261', 5]],
    pesoFinal: 90,
  },
  {
    id: 'prep-arepa-huevo',
    alias: ['Arepa de huevo'],
    porciones: [u('1 arepa', 150)],
    partes: C(0.5, 0.35),
    ingredientes: [['usda-168922', 50], ['taco-489', 50], ['taco-272', 10]],
    pesoFinal: 150,
  },
  {
    id: 'prep-arepa-choclo',
    alias: ['Arepa de choclo', 'arepa de chócolo', 'cachapa'],
    porciones: [u('1 arepa', 110)],
    partes: C(0.7, 0.2),
    ingredientes: [['taco-44', 80], ['usda-168922', 15], ['taco-494', 8], ['taco-461', 20], ['taco-261', 5]],
    pesoFinal: 110,
  },
  {
    id: 'prep-empanada-colombiana',
    alias: ['Empanada colombiana (de maíz)', 'empanada de maíz', 'empanada de papa y carne', 'empanada frita'],
    porciones: [u('1 empanada', 90), u('1 empanada pequeña', 45)],
    partes: C(0.7, 0.2),
    ingredientes: [['usda-168922', 35], ['taco-91', 25], ['taco-326', 15], ['taco-272', 8]],
    pesoFinal: 100,
  },
  {
    id: 'prep-bunuelo',
    alias: ['Buñuelo', 'buñuelos', 'bunuelo'],
    porciones: [u('1 buñuelo', 50)],
    partes: C(0.5, 0.3),
    ingredientes: [['taco-124', 15], ['taco-43', 5], ['taco-461', 22], ['taco-489', 8], ['taco-494', 2], ['taco-272', 7]],
    pesoFinal: 50,
  },
  {
    id: 'prep-changua',
    alias: ['Changua', 'caldo de leche con huevo'],
    porciones: [u('1 plato', 350)],
    partes: C(0.1, 0.8),
    ingredientes: [['taco-458', 200], ['taco-489', 50], ['taco-63', 15]],
    pesoFinal: 365,
  },
  {
    id: 'prep-calentado',
    alias: ['Calentado (arroz con fríjol)', 'calentado', 'calentao'],
    porciones: [u('1 plato', 250), u('1 porción', 150)],
    partes: C(0.5, 0.45),
    ingredientes: [['taco-3', 110], ['taco-561', 100], ['taco-107', 10], ['taco-272', 5]],
  },
  {
    id: 'prep-bandeja-paisa',
    alias: ['Bandeja paisa', 'plato montañero'],
    porciones: [u('1 bandeja', 620), u('½ bandeja', 310)],
    partes: C(0.45, 0.45, 0.05),
    ingredientes: [
      ['taco-3', 150], ['taco-561', 150], ['taco-326', 80], ['taco-445', 40], ['taco-490', 50],
      ['usda-168200', 60], ['taco-163', 40], ['usda-168922', 20],
    ],
    pesoFinal: 620,
  },
  {
    id: 'prep-ajiaco',
    alias: ['Ajiaco', 'ajiaco santafereño'],
    porciones: [u('1 plato', 500)],
    partes: C(0.4, 0.25),
    ingredientes: [['taco-408', 100], ['taco-91', 150], ['taco-44', 60], ['taco-447', 15]],
    pesoFinal: 500,
  },
  {
    id: 'prep-sancocho',
    alias: ['Sancocho', 'sancocho de gallina', 'sancocho de pollo', 'sancocho de res'],
    porciones: [u('1 plato', 500)],
    partes: C(0.45, 0.25, 0.05),
    ingredientes: [['taco-398', 100], ['taco-91', 80], ['taco-129', 80], ['taco-175', 60], ['taco-44', 40], ['taco-107', 15]],
    pesoFinal: 500,
  },
  {
    id: 'prep-arroz-pollo',
    alias: ['Arroz con pollo'],
    porciones: [u('1 plato', 250)],
    partes: C(0.6, 0.25, 0.15),
    ingredientes: [['taco-3', 150], ['taco-408', 60], ['taco-110', 20], ['taco-560', 15], ['taco-272', 5]],
  },
  {
    id: 'prep-huevos-pericos',
    alias: ['Huevos pericos', 'huevos revueltos con tomate y cebolla', 'pericos'],
    porciones: [u('1 porción (2 huevos)', 155)],
    partes: C(0, 0.65, 0.3),
    ingredientes: [['taco-489', 100], ['taco-157', 30], ['taco-107', 20], ['taco-272', 5]],
  },
  {
    id: 'prep-ensalada-verde',
    alias: ['Ensalada (lechuga y tomate)', 'ensalada', 'ensalada verde', 'ensalada de la casa', 'salada', 'ensalada de lechuga y tomate'],
    porciones: [u('1 porción', 100), u('1 plato', 200)],
    partes: C(0, 0, 1),
    ingredientes: [['taco-79', 40], ['taco-157', 50], ['taco-107', 10], ['taco-272', 3]],
  },
  {
    id: 'prep-sopa-verduras',
    alias: ['Sopa de verduras', 'sopa de legumbres', 'sopa de legumes'],
    porciones: [u('1 plato', 400)],
    partes: C(0.15, 0, 0.35),
    ingredientes: [['taco-91', 60], ['taco-110', 40], ['taco-149', 30], ['taco-71', 30], ['taco-107', 20], ['taco-272', 5]],
    pesoFinal: 400,
  },

  // ——— Brasileñas del día a día ———
  {
    id: 'prep-prato-feito',
    alias: ['Prato feito (corrientazo)', 'prato feito', 'pf', 'almuerzo ejecutivo', 'corrientazo', 'menú del día', 'comida corriente'],
    porciones: [u('1 plato', 450)],
    partes: C(0.45, 0.45, 0.1),
    ingredientes: [['taco-3', 150], ['taco-561', 100], ['taco-346', 100], ['taco-79', 20], ['taco-157', 30], ['taco-93', 50]],
  },
  {
    id: 'prep-misto-quente',
    alias: ['Sándwich caliente de jamón y queso', 'misto quente', 'sanduche de jamón y queso', 'sándwich de jamón y queso'],
    porciones: [u('1 sándwich', 95)],
    partes: C(0.55, 0.4),
    ingredientes: [['usda-174924', 50], ['usda-173864', 20], ['taco-463', 20], ['taco-261', 5]],
  },
  {
    id: 'prep-pan-mantequilla',
    alias: ['Pan con mantequilla', 'pão na chapa', 'pão com manteiga'],
    porciones: [u('1 pan', 58)],
    partes: C(0.9),
    ingredientes: [['taco-53', 50], ['taco-261', 8]],
  },
  {
    id: 'prep-pan-huevo',
    alias: ['Pan con huevo', 'pão com ovo'],
    porciones: [u('1 pan', 100)],
    partes: C(0.5, 0.5),
    ingredientes: [['taco-53', 50], ['taco-490', 50]],
  },
  {
    id: 'prep-pan-queso',
    alias: ['Pan con queso', 'pão com queijo'],
    porciones: [u('1 pan', 75)],
    partes: C(0.65, 0.35),
    ingredientes: [['taco-53', 50], ['taco-461', 25]],
  },
  {
    id: 'prep-tapioca-queso',
    alias: ['Tapioca con queso', 'tapioca de queijo', 'tapioca com queijo'],
    porciones: [u('1 tapioca', 100)],
    partes: C(0.65, 0.3),
    ingredientes: [['taco-124', 50], ['taco-463', 30]],
    pesoFinal: 100,
  },
  {
    id: 'prep-tapioca-pollo',
    alias: ['Tapioca con pollo y queso', 'tapioca de frango'],
    porciones: [u('1 tapioca', 130)],
    partes: C(0.5, 0.45),
    ingredientes: [['taco-124', 50], ['taco-408', 40], ['taco-468', 15]],
    pesoFinal: 130,
  },
  {
    id: 'prep-esfiha',
    alias: ['Esfiha de carne', 'esfiha', 'esfirra', 'sfiha'],
    porciones: [u('1 esfiha', 70)],
    partes: C(0.6, 0.3),
    ingredientes: [['taco-35', 35], ['taco-326', 20], ['taco-157', 5], ['taco-107', 5], ['taco-272', 3]],
    pesoFinal: 70,
  },
  {
    id: 'prep-perro-caliente',
    alias: ['Perro caliente', 'hot dog', 'cachorro-quente', 'perrito caliente'],
    porciones: [u('1 perro', 110)],
    partes: C(0.45, 0.4),
    ingredientes: [['usda-172796', 45], ['usda-172968', 45], ['usda-168556', 10], ['taco-524', 10]],
  },
  {
    id: 'prep-sanduche-natural',
    alias: ['Sándwich de pollo', 'sanduíche natural', 'sándwich natural', 'sanduche de pollo'],
    porciones: [u('1 sándwich', 125)],
    partes: C(0.4, 0.35, 0.2),
    ingredientes: [['taco-52', 50], ['taco-408', 40], ['taco-110', 15], ['taco-524', 10], ['taco-79', 10]],
  },
  {
    id: 'prep-acai-tigela',
    alias: ['Açaí en bowl (con granola y banano)', 'açaí na tigela', 'açaí', 'bowl de açaí', 'acai'],
    porciones: [u('1 vaso de 300 ml', 300), u('1 vaso de 500 ml', 500)],
    partes: C(0.1, 0, 0.1),
    ingredientes: [['taco-167', 250], ['usda-171646', 25], ['taco-182', 25]],
  },
  // ——— Frutas ya preparadas ———
  {
    id: 'prep-ensalada-frutas',
    alias: ['Ensalada de frutas', 'salada de frutas', 'frutas picadas', 'picado de frutas', 'macedonia', 'coctel de frutas', 'vaso de frutas'],
    porciones: [u('1 porción', 200), u('1 taza', 150)],
    partes: C(0, 0, 1),
    ingredientes: [['taco-225', 50], ['taco-182', 40], ['taco-164', 40], ['taco-228', 40], ['taco-239', 30]],
  },
  {
    id: 'prep-ensalada-frutas-crema',
    alias: ['Ensalada de frutas con crema y queso', 'ensalada de frutas colombiana', 'ensalada de frutas con crema', 'ensalada de frutas con queso'],
    porciones: [u('1 porción', 265)],
    partes: C(0, 0.05, 0.75),
    ingredientes: [['taco-225', 50], ['taco-182', 40], ['taco-164', 40], ['taco-228', 40], ['taco-239', 30], ['taco-447', 30], ['taco-453', 20], ['taco-463', 15]],
  },
  {
    id: 'prep-ensalada-frutas-helado',
    alias: ['Ensalada de frutas con helado', 'frutas con helado'],
    porciones: [u('1 porción', 275)],
    partes: C(0, 0, 0.73),
    ingredientes: [['taco-225', 50], ['taco-182', 40], ['taco-164', 40], ['taco-228', 40], ['taco-239', 30], ['usda-167575', 60], ['taco-447', 15]],
  },
  {
    id: 'prep-ensalada-frutas-yogur',
    alias: ['Ensalada de frutas con yogur y granola', 'frutas con yogur', 'bowl de frutas con yogur'],
    porciones: [u('1 porción', 270)],
    partes: C(0.05, 0.35, 0.55),
    ingredientes: [['taco-225', 40], ['taco-182', 40], ['taco-239', 30], ['taco-228', 40], ['usda-171304', 100], ['usda-171646', 20]],
  },
  {
    id: 'prep-salpicon',
    alias: ['Salpicón de frutas', 'salpicón', 'salpicon'],
    porciones: [u('1 vaso', 330)],
    partes: C(0, 0, 0.7),
    ingredientes: [['taco-235', 80], ['taco-236', 50], ['taco-225', 50], ['taco-164', 30], ['taco-182', 20], ['taco-215', 100]],
  },
  {
    id: 'prep-fresas-crema',
    alias: ['Fresas con crema', 'morangos com creme', 'fresas con chantilly'],
    porciones: [u('1 porción', 200)],
    partes: C(0, 0, 0.75),
    ingredientes: [['taco-239', 150], ['taco-447', 40], ['taco-494', 10]],
  },
  {
    id: 'prep-brigadeiro',
    alias: ['Brigadeiro', 'brigadeiros', 'trufa de chocolate'],
    porciones: [u('1 brigadeiro', 16)],
    partes: C(0),
    ingredientes: [['taco-453', 395], ['taco-261', 15], ['taco-491', 30]],
    pesoFinal: 400,
  },
  {
    id: 'prep-pudim',
    alias: ['Flan (pudim de leite)', 'pudim', 'pudim de leite', 'flan'],
    porciones: [u('1 tajada', 100)],
    partes: C(0, 0.1),
    ingredientes: [['taco-453', 395], ['taco-458', 395], ['taco-489', 150], ['taco-494', 100]],
    pesoFinal: 1000,
  },
]
