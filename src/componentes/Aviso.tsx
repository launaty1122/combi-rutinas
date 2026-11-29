import { useEffect, useSyncExternalStore } from 'react'

/**
 * El aviso negro de abajo ("Quitaste huevo · Deshacer"). Es uno solo para toda la app:
 * cualquier pantalla llama a avisar(...) y <Aviso /> (en App) lo muestra unos segundos.
 */
interface DatosAviso {
  texto: string
  /** Si se pasa, aparece el botón "Deshacer". */
  deshacer?: () => unknown
  id: number
}

let actual: DatosAviso | null = null
let contador = 0
const oyentes = new Set<() => void>()
const emitir = () => oyentes.forEach((o) => o())

export function avisar(texto: string, deshacer?: () => unknown): void {
  actual = { texto, deshacer, id: ++contador }
  emitir()
}

function cerrar(id: number) {
  if (actual?.id === id) {
    actual = null
    emitir()
  }
}

function suscribir(o: () => void) {
  oyentes.add(o)
  return () => oyentes.delete(o)
}

export function Aviso() {
  const aviso = useSyncExternalStore(suscribir, () => actual)

  useEffect(() => {
    if (!aviso) return
    // Con "Deshacer" se da más tiempo para alcanzar a tocarlo.
    const t = setTimeout(() => cerrar(aviso.id), aviso.deshacer ? 6000 : 3500)
    return () => clearTimeout(t)
  }, [aviso])

  if (!aviso) return null
  return (
    <div
      key={aviso.id}
      role="status"
      className="aviso-entra fixed inset-x-4 bottom-24 z-30 mx-auto flex min-h-14 max-w-md items-center justify-between gap-3 rounded-full bg-noche py-2 pr-2 pl-5 text-crema shadow-lg dark:bg-crema dark:text-noche"
    >
      <span className="py-1.5 text-sm font-semibold">{aviso.texto}</span>
      {aviso.deshacer && (
        <button
          type="button"
          onClick={async () => {
            cerrar(aviso.id)
            await aviso.deshacer?.()
          }}
          className="h-10 shrink-0 rounded-full bg-limon-verde px-4 text-sm font-bold text-noche transition-transform duration-150 ease-out active:scale-[0.96]"
        >
          Deshacer
        </button>
      )}
    </div>
  )
}
