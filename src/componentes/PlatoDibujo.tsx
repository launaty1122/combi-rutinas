import type { Plato } from '../logica/plato'

/**
 * El platico de cada comida: ½ verduras y frutas, ¼ proteína, ¼ carbohidrato.
 * Cada parte se va llenando (color y dibujitos) según lo que anotaste. Sin números.
 */
export function PlatoDibujo({ plato, tam = 64 }: { plato: Plato; tam?: number }) {
  const lleno = (f: number) => 0.14 + 0.86 * f
  const verse = (f: number) => (f > 0.05 ? 0.35 + 0.65 * f : 0)
  const etiqueta = `Plato: verduras y frutas ${pct(plato.vegetal)}, proteína ${pct(plato.proteina)}, carbohidrato ${pct(plato.carbohidrato)}`
  return (
    <svg viewBox="0 0 100 100" width={tam} height={tam} role="img" aria-label={etiqueta} className="shrink-0">
      {/* sombra y borde del plato */}
      <ellipse cx="51" cy="54" rx="46" ry="45" fill="rgba(16,37,30,0.12)" />
      <circle cx="50" cy="50" r="46" fill="#FFFDF6" stroke="rgba(16,37,30,0.10)" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="39" fill="#F4F0E4" />

      {/* ½ verduras y frutas */}
      <path d="M50 12 A38 38 0 0 0 50 88 Z" fill="#AED140" opacity={lleno(plato.vegetal)} />
      <g opacity={verse(plato.vegetal)} fill="#5E8A12">
        <ellipse cx="30" cy="34" rx="7" ry="3.6" transform="rotate(-35 30 34)" />
        <ellipse cx="40" cy="27" rx="5" ry="2.6" transform="rotate(20 40 27)" />
        <ellipse cx="24" cy="52" rx="6.5" ry="3.4" transform="rotate(70 24 52)" />
        <circle cx="38" cy="50" r="5" fill="#F2923B" />
        <circle cx="31" cy="68" r="4.2" fill="#E0566B" />
        <ellipse cx="41" cy="73" rx="6" ry="3" transform="rotate(-20 41 73)" />
        <path d="M38 50 m-1.5 -5 q1.5 -3 3 0" stroke="#5E8A12" strokeWidth="1.4" fill="none" />
      </g>

      {/* ¼ proteína */}
      <path d="M50 50 L50 12 A38 38 0 0 1 88 50 Z" fill="#C9C2F7" opacity={lleno(plato.proteina)} />
      <g opacity={verse(plato.proteina)}>
        <ellipse cx="67" cy="32" rx="10" ry="8" fill="#FFFDF6" />
        <circle cx="68" cy="33" r="4" fill="#F6C817" />
      </g>

      {/* ¼ carbohidrato */}
      <path d="M50 50 L88 50 A38 38 0 0 1 50 88 Z" fill="#F6C817" opacity={lleno(plato.carbohidrato)} />
      <g opacity={verse(plato.carbohidrato)} fill="#FFFDF6">
        <ellipse cx="61" cy="62" rx="2.6" ry="1.4" transform="rotate(30 61 62)" />
        <ellipse cx="70" cy="60" rx="2.6" ry="1.4" transform="rotate(-20 70 60)" />
        <ellipse cx="66" cy="69" rx="2.6" ry="1.4" transform="rotate(60 66 69)" />
        <ellipse cx="75" cy="67" rx="2.6" ry="1.4" transform="rotate(10 75 67)" />
        <ellipse cx="58" cy="73" rx="2.6" ry="1.4" transform="rotate(-40 58 73)" />
        <ellipse cx="70" cy="76" rx="2.6" ry="1.4" transform="rotate(25 70 76)" />
      </g>

      {/* separaciones */}
      <path d="M50 12 L50 88 M50 50 L88 50" stroke="#FFFDF6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function pct(f: number) {
  return f >= 0.95 ? 'completo' : f <= 0.05 ? 'vacío' : 'a medias'
}
