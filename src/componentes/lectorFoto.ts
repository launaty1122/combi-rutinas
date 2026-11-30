/**
 * Lector de texto en fotos (OCR) que usan "Leer la tabla con una foto" y "Leer una factura".
 * Funciona en el celular con Tesseract, en portugués; se descarga solo la primera vez (unos MB,
 * necesita internet). La foto nunca sale del celular.
 */
type Etapa = 'preparar la foto' | 'cargar el lector' | 'descargar el lector' | 'leer la foto'

export class ErrorLector extends Error {
  /** En qué paso falló, para el mensaje. */
  etapa: Etapa
  constructor(etapa: Etapa, causa: unknown) {
    super(`Falló al ${etapa}: ${causa instanceof Error ? causa.message : String(causa)}`)
    this.etapa = etapa
  }
  /** true si el problema fue de internet (descargar el lector). */
  get esDeInternet() {
    return this.etapa === 'cargar el lector' || this.etapa === 'descargar el lector'
  }
}

export async function leerTextoDeFoto(
  fotoOriginal: File,
  { maxLado, textoLeyendo, alProgreso }: { maxLado: number; textoLeyendo: string; alProgreso: (paso: string, progreso: number) => void },
): Promise<string> {
  let etapa: Etapa = 'preparar la foto'
  try {
    // Las fotos del celular son enormes (12 MP o más): el lector se queda sin memoria.
    const foto = await achicarFoto(fotoOriginal, maxLado)
    etapa = 'cargar el lector'
    // Se carga solo cuando se usa, para no hacer pesada la app.
    // Tesseract.js es CommonJS: sus funciones llegan directo o dentro de "default".
    const mod = (await import('tesseract.js')) as typeof import('tesseract.js') & { default?: typeof import('tesseract.js') }
    const createWorker = mod.createWorker ?? mod.default?.createWorker
    if (!createWorker) throw new Error('Tesseract no cargó')
    etapa = 'descargar el lector'
    const worker = await createWorker('por', 1, {
      logger: (m: { status: string; progress: number }) =>
        alProgreso(m.status.includes('recognizing') ? textoLeyendo : 'Descargando el lector (solo la primera vez)…', m.progress),
    })
    etapa = 'leer la foto'
    const { data } = await worker.recognize(foto)
    await worker.terminate()
    return data.text
  } catch (e) {
    throw new ErrorLector(etapa, e)
  }
}

/**
 * Achica la foto para que el lector no se quede sin memoria en el celular.
 * Si el navegador no puede (o la foto ya es pequeña), devuelve la original.
 */
async function achicarFoto(foto: File, maxLado: number): Promise<Blob> {
  if (typeof createImageBitmap !== 'function') return foto
  const img = await createImageBitmap(foto)
  const escala = Math.min(1, maxLado / Math.max(img.width, img.height))
  if (escala === 1) {
    img.close()
    return foto
  }
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(img.width * escala)
  lienzo.height = Math.round(img.height * escala)
  const ctx = lienzo.getContext('2d')
  if (!ctx) {
    img.close()
    return foto
  }
  ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height)
  img.close()
  return await new Promise<Blob>((resolver) => lienzo.toBlob((b) => resolver(b ?? foto), 'image/jpeg', 0.92))
}
