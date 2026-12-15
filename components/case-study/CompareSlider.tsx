"use client";

import Image from "next/image";
import { useState } from "react";
import type { StaticImageData } from "next/image";
import { useEnhanced } from "./useEnhanced";

type Side = { src: StaticImageData; alt: string; label: string };

type Props = {
  before: Side;
  after: Side;
  /** Etiqueta del deslizador ("Comparison position"). */
  rangeLabel: string;
  hint: string;
};

/*
 * Comparador antes/después: las dos imágenes superpuestas, "after" recortada
 * desde la izquierda según el deslizador. Se maneja con un <input type="range">
 * nativo (teclado, lectores de pantalla y táctil sin código extra).
 * Las dos imágenes deben tener el mismo encuadre; el marco toma la proporción
 * de "before".
 * Sin JavaScript: las dos imágenes lado a lado, como en el paso 3a.
 */
export default function CompareSlider({ before, after, rangeLabel, hint }: Props) {
  const enhanced = useEnhanced();
  const [position, setPosition] = useState(50);

  if (!enhanced) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        {[before, after].map((side) => (
          <figure key={side.label} className="flex flex-col gap-2">
            <Image
              src={side.src}
              alt={side.alt}
              placeholder="blur"
              sizes="(min-width: 768px) 50vw, 100vw"
              className="h-auto w-full border border-line"
            />
            <figcaption className="text-small">{side.label}</figcaption>
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-small">{hint}</p>
      <div
        className="relative mx-auto w-full overflow-hidden border border-line"
        style={{
          aspectRatio: `${before.src.width} / ${before.src.height}`,
          // Tamaño contenido: la comparación se lee mejor de un vistazo que a
          // pantalla completa. Máx. 44rem de ancho y 60 % del alto de la ventana
          // (las capturas verticales de móvil quedan enteras, sin scroll).
          maxWidth: `min(100%, 44rem, calc(60svh * ${before.src.width} / ${before.src.height}))`,
        }}
      >
        <Image src={before.src} alt={before.alt} placeholder="blur" fill sizes="(min-width: 44rem) 44rem, 100vw" className="object-cover object-top" />
        <Image
          src={after.src}
          alt={after.alt}
          placeholder="blur"
          fill
          sizes="(min-width: 44rem) 44rem, 100vw"
          className="object-cover object-top"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        />
        <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-(--lime)" style={{ left: `${position}%` }} />
        <span aria-hidden="true" className="absolute bottom-3 left-3 bg-(--background) px-2 py-1 text-small">
          {before.label}
        </span>
        <span aria-hidden="true" className="absolute bottom-3 right-3 bg-(--background) px-2 py-1 text-small">
          {after.label}
        </span>
      </div>
      <label className="mx-auto flex w-full max-w-[44rem] flex-wrap items-center gap-4 text-small">
        <span>{rangeLabel}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-valuetext={`${before.label} ${position} %, ${after.label} ${100 - position} %`}
          className="min-h-11 flex-[1_1_15rem] accent-(--lime)"
        />
      </label>
    </div>
  );
}
