import type { MomentoComida } from './tipos'

/**
 * Tu rutina: en qué franja de horas sueles hacer cada comida y cada cuánto tomar agua.
 * De aquí salen tres cosas: las franjas que ves en Hoy, qué comida "toca" ahora
 * y los recordatorios que se agregan al calendario del celular.
 */
export interface Franja {
  momento: Exclude<MomentoComida, 'otro'>
  /** "HH:MM" */
  inicio: string
  fin: string
  /** Si se agrega como recordatorio al calendario. */
  recordar: boolean
}

export interface Rutina {
  franjas: Franja[]
  agua: { recordar: boolean; desde: string; hasta: string; cadaHoras: number }
}

export const RUTINA_POR_DEFECTO: Rutina = {
  franjas: [
    { momento: 'desayuno', inicio: '07:00', fin: '10:00', recordar: true },
    { momento: 'almuerzo', inicio: '12:00', fin: '14:00', recordar: true },
    { momento: 'merienda', inicio: '16:00', fin: '17:30', recordar: true },
    { momento: 'cena', inicio: '19:00', fin: '21:00', recordar: true },
  ],
  agua: { recordar: true, desde: '09:00', hasta: '21:00', cadaHoras: 2 },
}

/** "07:30" → 450 (minutos desde la medianoche). */
export const minutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}
const ahoraEnMinutos = (d: Date) => d.getHours() * 60 + d.getMinutes()

/** "07:00" → "7", "17:30" → "17:30" (para mostrar "7–10 h"). */
export function horaCorta(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  return m ? `${h}:${String(m).padStart(2, '0')}` : String(h)
}

/** La comida que toca a esta hora: la franja en la que estás, o la siguiente; de noche, la cena. */
export function momentoAhora(franjas: Franja[], ahora: Date = new Date()): MomentoComida {
  const t = ahoraEnMinutos(ahora)
  const orden = [...franjas].sort((a, b) => minutos(a.inicio) - minutos(b.inicio))
  const dentro = orden.find((f) => t >= minutos(f.inicio) && t <= minutos(f.fin))
  if (dentro) return dentro.momento
  const siguiente = orden.find((f) => minutos(f.inicio) > t)
  return siguiente?.momento ?? orden.at(-1)?.momento ?? 'cena'
}

/**
 * La comida cuya franja ya pasó y no tiene nada anotado (la más reciente).
 * Sirve para un recordatorio amable en Hoy, nunca para regañar.
 */
export function comidaPendiente(franjas: Franja[], anotados: Set<MomentoComida>, ahora: Date = new Date()): MomentoComida | null {
  const t = ahoraEnMinutos(ahora)
  const pasadas = franjas.filter((f) => minutos(f.fin) <= t && !anotados.has(f.momento)).sort((a, b) => minutos(b.fin) - minutos(a.fin))
  return pasadas[0]?.momento ?? null
}

// ——— Recordatorios para el calendario del celular (.ics) ———

const NOMBRE: Record<Franja['momento'], string> = { desayuno: 'Desayuno', almuerzo: 'Almuerzo', merienda: 'Merienda', cena: 'Cena' }
const TEXTO: Record<Franja['momento'], string> = {
  desayuno: 'Algo antes de empezar el día. Si hoy tomas la pastilla, mejor antes de que haga efecto.',
  almuerzo: '¿Ya comiste? Si no hay hambre, algo pequeño también cuenta.',
  merienda: 'Un snack: fruta, yogur, un puñado de maní o un batido.',
  cena: 'Hora de cenar, mejor un rato antes de dormir.',
}

/** Escapa el texto según el formato de calendario (comas, punto y coma, saltos). */
const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
const fechaIcs = (iso: string, hhmm: string) => `${iso.replace(/-/g, '')}T${hhmm.replace(':', '')}00`

/**
 * Arma el archivo de calendario con eventos que se repiten todos los días.
 * Cada evento tiene un identificador fijo: si lo importas otra vez, se actualiza en vez de duplicarse.
 */
export function calendarioRecordatorios(r: Rutina, desde: string, urlApp: string): string {
  const eventos: string[] = []
  const evento = (uid: string, hora: string, titulo: string, texto: string) =>
    eventos.push(
      [
        'BEGIN:VEVENT',
        `UID:${uid}@combi-rutinas`,
        `DTSTAMP:${fechaIcs(desde, '00:00')}Z`,
        `DTSTART:${fechaIcs(desde, hora)}`,
        'DURATION:PT15M',
        'RRULE:FREQ=DAILY',
        `SUMMARY:${esc(titulo)}`,
        `DESCRIPTION:${esc(`${texto}\n\nAnotar en Combi: ${urlApp}`)}`,
        `URL:${urlApp}`,
        'TRANSP:TRANSPARENT',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${esc(titulo)}`,
        'TRIGGER:PT0M',
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n'),
    )

  for (const f of r.franjas) if (f.recordar) evento(`comida-${f.momento}`, f.inicio, `🍽️ ${NOMBRE[f.momento]}`, TEXTO[f.momento])

  if (r.agua.recordar && r.agua.cadaHoras > 0) {
    for (let t = minutos(r.agua.desde); t <= minutos(r.agua.hasta); t += r.agua.cadaHoras * 60) {
      const hora = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
      evento(`agua-${hora.replace(':', '')}`, hora, '💧 Un vasito de agua', 'Tómalo y anótalo con el botón +.')
    }
  }

  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Combi Rutinas//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Combi Rutinas', ...eventos, 'END:VCALENDAR', ''].join('\r\n')
}
