import { describe, expect, it } from 'vitest'
import { calendarioRecordatorios, comidaPendiente, horaCorta, momentoAhora, RUTINA_POR_DEFECTO } from './rutina'

const a = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return new Date(2026, 10, 28, h, m)
}
const { franjas } = RUTINA_POR_DEFECTO

describe('franjas de comida', () => {
  it('sabe qué comida toca', () => {
    expect(momentoAhora(franjas, a('08:15'))).toBe('desayuno')
    expect(momentoAhora(franjas, a('11:00'))).toBe('almuerzo') // entre franjas: la siguiente
    expect(momentoAhora(franjas, a('23:30'))).toBe('cena')
  })

  it('avisa la comida que pasó sin anotar, la más reciente', () => {
    expect(comidaPendiente(franjas, new Set(), a('09:00'))).toBeNull()
    expect(comidaPendiente(franjas, new Set(), a('14:30'))).toBe('almuerzo')
    expect(comidaPendiente(franjas, new Set(['almuerzo']), a('14:30'))).toBe('desayuno')
    expect(comidaPendiente(franjas, new Set(['desayuno', 'almuerzo']), a('15:00'))).toBeNull()
  })

  it('muestra las horas cortas', () => {
    expect(horaCorta('07:00')).toBe('7')
    expect(horaCorta('17:30')).toBe('17:30')
  })
})

describe('recordatorios para el calendario', () => {
  const ics = calendarioRecordatorios(RUTINA_POR_DEFECTO, '2026-11-28', 'https://ejemplo.github.io/combi/')

  it('una alarma diaria por comida y por cada vaso de agua', () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(4 + 7) // 4 comidas + agua de 9 a 21 cada 2 h
    expect(ics).toContain('DTSTART:20261128T120000')
    expect(ics).toContain('RRULE:FREQ=DAILY')
    expect(ics).toContain('UID:agua-2100@combi-rutinas')
  })

  it('respeta lo que no quieres que te recuerde', () => {
    const r = { ...RUTINA_POR_DEFECTO, agua: { ...RUTINA_POR_DEFECTO.agua, recordar: false } }
    expect(calendarioRecordatorios(r, '2026-11-28', 'x').match(/BEGIN:VEVENT/g)).toHaveLength(4)
  })

  it('escapa las comas del texto', () => {
    expect(ics).toContain(`fruta${String.fromCharCode(92)}, yogur`)
  })
})
