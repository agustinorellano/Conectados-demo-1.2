import { useEffect, useRef } from 'react';

/**
 * Comportamiento accesible común a todos los modales, hojas y cajones:
 *  - Escape cierra (solo el de más arriba si hay varios abiertos).
 *  - El foco queda atrapado adentro (Tab / Shift+Tab dan la vuelta).
 *  - Al abrir, el foco pasa al primer control; al cerrar, vuelve a donde estaba.
 *
 * Uso: envolver el fondo y el panel del modal con <DialogScope label="…" onClose={…}>.
 * No agrega ningún elemento visual (display: contents), así que no cambia el diseño.
 */

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

// Modales abiertos, del más antiguo al más nuevo. Solo el último responde a Escape y Tab.
const stack = [];

const isVisible = (el) => el.getClientRects().length > 0;

function getFocusable(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter(isVisible);
}

export function useDialog(ref, onClose) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    const token = {};
    stack.push(token);
    const previouslyFocused = document.activeElement;

    // Foco inicial: primer botón o enlace (evita abrir el teclado del celular por un campo de texto).
    const items = getFocusable(root);
    const initial = items.find((el) => el.matches('button, a[href], [tabindex]')) || items[0];
    initial?.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (stack[stack.length - 1] !== token) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (e.key !== 'Tab') return;
      const list = getFocusable(root);
      if (list.length === 0) { e.preventDefault(); return; }
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (!root.contains(active)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      const i = stack.indexOf(token);
      if (i !== -1) stack.splice(i, 1);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus?.({ preventScroll: true });
      }
    };
  }, [ref]);
}

export function DialogScope({ label, onClose, children }) {
  const ref = useRef(null);
  useDialog(ref, onClose);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={label} style={{ display: 'contents' }}>
      {children}
    </div>
  );
}
