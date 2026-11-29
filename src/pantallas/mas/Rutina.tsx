import { useState } from "react";
import { avisar } from "../../componentes/Aviso";
import { BOTON_PRINCIPAL } from "../../componentes/estilos";
import { Icono } from "../../componentes/Icono";
import { guardarRutina, useRutina } from "../../db/ajustes";
import { MOMENTOS } from "../../logica/diario";
import { hoyISO } from "../../logica/fechas";
import {
  calendarioRecordatorios,
  minutos,
  type Franja,
  type Rutina,
} from "../../logica/rutina";

const hora =
  "h-11 rounded-2xl bg-pista px-3 text-base font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-limon";

/**
 * Tus horarios: las franjas de cada comida (se ven en Hoy) y los recordatorios,
 * que se agregan al calendario del celular para que te avise aunque la app esté cerrada.
 */
export function SeccionRutina() {
  const rutina = useRutina();
  const [ayuda, setAyuda] = useState(false);

  const cambiarFranja = (m: Franja["momento"], cambios: Partial<Franja>) =>
    guardarRutina({
      ...rutina,
      franjas: rutina.franjas.map((f) =>
        f.momento === m ? { ...f, ...cambios } : f,
      ),
    });
  const cambiarAgua = (cambios: Partial<Rutina["agua"]>) =>
    guardarRutina({ ...rutina, agua: { ...rutina.agua, ...cambios } });

  async function agregarAlCalendario() {
    const url = `${location.origin}${location.pathname}#/hoy`;
    const ics = calendarioRecordatorios(rutina, hoyISO(), url);
    const archivo = new File([ics], "combi-rutinas.ics", {
      type: "text/calendar",
    });
    // En el celular, "compartir" deja elegir la app de calendario directamente.
    if (navigator.canShare?.({ files: [archivo] })) {
      try {
        await navigator.share({
          files: [archivo],
          title: "Recordatorios de Combi Rutinas",
        });
        return;
      } catch {
        // Si la persona cancela o no se puede, se descarga como archivo.
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(archivo);
    a.download = "combi-rutinas.ics";
    a.click();
    URL.revokeObjectURL(a.href);
    avisar("Listo: abre el archivo combi-rutinas.ics");
  }

  const cuantosAgua = rutina.agua.recordar
    ? Math.floor(
        (minutos(rutina.agua.hasta) - minutos(rutina.agua.desde)) /
          (rutina.agua.cadaHoras * 60),
      ) + 1
    : 0;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-titulo text-xl font-semibold">Mis horarios</h2>
      <p className="-mt-1 text-sm text-tinta-suave">
        Las franjas se ven en Hoy y te recuerdan con cariño si se pasó una
        comida. Ajústalas a tu vida: son tuyas.
      </p>

      <ul className="flex flex-col gap-1 rounded-[22px] bg-tarjeta p-2">
        {rutina.franjas.map((f) => {
          const m = MOMENTOS.find((x) => x.id === f.momento);
          return (
            <li key={f.momento} className="flex flex-col gap-1 px-2 py-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="size-3 rounded-full"
                  style={{ background: m?.color }}
                  aria-hidden="true"
                />
                <span className="flex-1 font-bold">{m?.nombre}</span>
                <label className="flex min-h-10 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={f.recordar}
                    onChange={(e) =>
                      cambiarFranja(f.momento, { recordar: e.target.checked })
                    }
                    className="size-5 accent-finca"
                  />
                  Avisar
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={f.inicio}
                  onChange={(e) =>
                    e.target.value &&
                    cambiarFranja(f.momento, { inicio: e.target.value })
                  }
                  aria-label={`${m?.nombre}: desde`}
                  className={`${hora} min-w-0 flex-1`}
                />
                <span className="text-tinta-suave">a</span>
                <input
                  type="time"
                  value={f.fin}
                  onChange={(e) =>
                    e.target.value &&
                    cambiarFranja(f.momento, { fin: e.target.value })
                  }
                  aria-label={`${m?.nombre}: hasta`}
                  className={`${hora} min-w-0 flex-1`}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2 rounded-[22px] bg-tarjeta p-4">
        <label className="flex min-h-11 items-center gap-2 font-bold">
          <input
            type="checkbox"
            checked={rutina.agua.recordar}
            onChange={(e) => cambiarAgua({ recordar: e.target.checked })}
            className="size-5 accent-finca"
          />
          Recordarme tomar agua
        </label>
        {rutina.agua.recordar && (
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span>Cada</span>
              {[1, 2, 3].map((h) => (
                <button
                  key={h}
                  type="button"
                  aria-pressed={rutina.agua.cadaHoras === h}
                  onClick={() => cambiarAgua({ cadaHoras: h })}
                  className={`h-10 rounded-full px-3 font-bold ${rutina.agua.cadaHoras === h ? "bg-noche text-crema dark:bg-limon-verde dark:text-noche" : "bg-pista"}`}
                >
                  {h} h
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span>de</span>
              <input
                type="time"
                value={rutina.agua.desde}
                onChange={(e) =>
                  e.target.value && cambiarAgua({ desde: e.target.value })
                }
                aria-label="Agua: desde"
                className={`${hora} min-w-0 flex-1`}
              />
              <span>a</span>
              <input
                type="time"
                value={rutina.agua.hasta}
                onChange={(e) =>
                  e.target.value && cambiarAgua({ hasta: e.target.value })
                }
                aria-label="Agua: hasta"
                className={`${hora} min-w-0 flex-1`}
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={agregarAlCalendario}
        className={`${BOTON_PRINCIPAL} flex items-center justify-center gap-2`}
      >
        <Icono nombre="reloj" tam={20} /> Agregar a mi calendario
      </button>
      <p className="-mt-1 text-center text-xs text-tinta-suave">
        {rutina.franjas.filter((f) => f.recordar).length} comidas
        {cuantosAgua ? ` y ${cuantosAgua} vasos de agua` : ""}, todos los días.
        Te avisa el celular aunque Combi esté cerrada.
      </p>

      <button
        type="button"
        onClick={() => setAyuda(!ayuda)}
        aria-expanded={ayuda}
        className="self-start text-sm font-bold underline underline-offset-2"
      >
        ¿Cómo funciona?
      </button>
      {ayuda && (
        <div className="flex flex-col gap-2 rounded-[22px] bg-pista p-4 text-sm leading-relaxed">
          <p>
            Una app web no puede mandarte avisos a una hora si está cerrada. El
            calendario de tu celular sí, así que Combi le pasa tus horarios y él
            te avisa. Cada aviso trae el enlace para abrir Combi y anotar.
          </p>
          <p>
            <strong>Recomendado:</strong> guárdalos en un calendario aparte
            llamado <strong>"Combi Rutinas"</strong>. Así tienen su propio
            color, los puedes ocultar un día y, si quieres empezar de cero, lo
            borras completo.
          </p>
          <p>
            <strong>Android:</strong> toca el botón y elige tu calendario. Si tu
            celular no lo abre, en un computador entra a calendar.google.com →
            Configuración → Crear calendario ("Combi Rutinas") → Importar, y
            sube el archivo. En la configuración de ese calendario pon la
            notificación <em>"a la hora del evento"</em>.
          </p>
          <p>
            <strong>iPhone:</strong> toca el botón, abre el archivo y elige
            "Agregar todo".
          </p>
          <p>
            <strong>Si cambias tus horarios:</strong> vuelve a tocar el botón.
            Las comidas se actualizan solas; si cambiaste las horas del agua,
            borra el calendario "Combi Rutinas" y agrégalo otra vez para que no
            queden avisos viejos.
          </p>
        </div>
      )}
    </section>
  );
}
