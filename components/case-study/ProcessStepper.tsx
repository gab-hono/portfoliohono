"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useEnhanced } from "./useEnhanced";

type Step = { id: string; label: string; panel: ReactNode };

type Props = {
  /** Nombre accesible de la lista de pestañas. */
  label: string;
  steps: readonly Step[];
};

/*
 * Pasos del proceso como pestañas (patrón "tabs" de la WAI-ARIA APG):
 * flechas izquierda/derecha, Inicio y Fin mueven el foco y activan la
 * pestaña; solo la activa entra en el orden de Tab.
 * Sin JavaScript (useEnhanced = false): lista ordenada con todos los pasos,
 * la misma que en el paso 3a.
 * Los paneles inactivos llevan hidden: su texto sigue en el HTML.
 */
export default function ProcessStepper({ label, steps }: Props) {
  const enhanced = useEnhanced();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  if (!enhanced) {
    return (
      <ol className="flex flex-col gap-16">
        {steps.map((step) => (
          <li key={step.id}>{step.panel}</li>
        ))}
      </ol>
    );
  }

  const select = (index: number) => {
    setActive(index);
    tabs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = steps.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key]);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
        {steps.map((step, index) => {
          const selected = index === active;
          return (
            <button
              key={step.id}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`tab-${step.id}`}
              aria-selected={selected}
              aria-controls={`panel-${step.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={onKeyDown}
              className={`min-h-11 border border-foreground px-4 py-2 text-small ${
                selected ? "bg-foreground text-(--background)" : "hover:underline"
              }`}
            >
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")} </span>
              {step.label}
            </button>
          );
        })}
      </div>
      {steps.map((step, index) => (
        <div
          key={step.id}
          role="tabpanel"
          id={`panel-${step.id}`}
          aria-labelledby={`tab-${step.id}`}
          tabIndex={0}
          hidden={index !== active}
        >
          {step.panel}
        </div>
      ))}
    </div>
  );
}
