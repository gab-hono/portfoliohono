"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false en el HTML del servidor (y sin JavaScript), true en el navegador.
 * Las mejoras (pestañas, deslizador) se montan solo con true: sin JS, la
 * página muestra la versión estática completa.
 * useSyncExternalStore y no useEffect + setState: sin render en cascada
 * ni aviso de hidratación.
 */
export function useEnhanced() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
