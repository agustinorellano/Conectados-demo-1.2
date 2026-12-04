import { motion } from 'framer-motion';
import { ConnectIcon, PassIcon, SaveIcon, UndoIcon } from '../icons/ConnectIcons';

const GLASS = { backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' };
const HOVER = { scale: 1.08 };
const TAP = { scale: 0.88 };

// Alto de la fila = botón principal; el resto se centra contra él.
const SIZE = { primary: 72, secondary: 60, small: 44 };
const offset = (size) => (SIZE.primary - size) / 2;

// Respuesta háptica corta donde el dispositivo la soporta (Android); no-op en el resto.
const buzz = () => { try { navigator.vibrate?.(10); } catch { /* sin soporte */ } };

/**
 * Jerarquía: Conectar es el único relleno sólido (acción principal),
 * Pasar es contorno, y Deshacer / Guardar son terciarios y neutros.
 *
 * - canUndo: false → Deshacer apagado (nada que deshacer).
 * - saved: true → Guardar se pinta de ámbar y relleno.
 * - likeQuota: { used, limit } para planes con tope diario; null si no hay tope.
 * El acceso a "ver perfil" lo da el botón de la propia tarjeta, no esta barra.
 */
function ActionButtons({ onUndo, onSkip, onSave, onLike, canUndo = true, saved = false, likeQuota = null, bottomOffset = 22 }) {
  const quotaReached = Boolean(likeQuota) && likeQuota.used >= likeQuota.limit;

  return (
    <>
      {/* Bottom gradient */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-40"
        style={{
          height: '32%',
          background: 'linear-gradient(to top, rgba(4,8,16,0.97) 0%, rgba(4,8,16,0.55) 50%, transparent 100%)',
        }}
      />

      {/* Buttons row — el BottomNav ocupa su propio espacio debajo, así que solo hace falta aire propio */}
      <div
        className="absolute inset-x-0 bottom-0 z-50 flex items-start justify-center gap-5"
        style={{ paddingBottom: bottomOffset, paddingTop: '10px' }}
      >
        {/* Deshacer — terciario */}
        <motion.button
          type="button"
          onClick={() => { buzz(); onUndo?.(); }}
          disabled={!canUndo}
          aria-label="Deshacer"
          whileHover={canUndo ? HOVER : undefined}
          whileTap={canUndo ? TAP : undefined}
          className="flex items-center justify-center rounded-full transition-opacity"
          style={{
            ...GLASS,
            width: SIZE.small, height: SIZE.small, marginTop: offset(SIZE.small),
            background: 'rgba(255,255,255,0.08)',
            border: '1.5px solid rgba(255,255,255,0.16)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
            opacity: canUndo ? 1 : 0.35,
          }}
        >
          <UndoIcon size={24} strokeWidth={2.2} className="text-white/75" />
        </motion.button>

        {/* Pasar — secundario (contorno) */}
        <div className="flex flex-col items-center gap-1.5" style={{ marginTop: offset(SIZE.secondary) }}>
          <motion.button
            type="button"
            onClick={() => { buzz(); onSkip?.(); }}
            aria-label="Pasar"
            whileHover={HOVER}
            whileTap={TAP}
            className="flex items-center justify-center rounded-full"
            style={{
              ...GLASS,
              width: SIZE.secondary, height: SIZE.secondary,
              background: 'rgba(255,255,255,0.06)',
              border: '2px solid rgba(255,255,255,0.45)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            }}
          >
            <PassIcon size={32} strokeWidth={2.3} className="text-white" />
          </motion.button>
          <span className="text-[11px] font-medium text-white/60">Pasar</span>
        </div>

        {/* Conectar — principal (sólido) */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="relative">
            <motion.button
              type="button"
              onClick={() => { buzz(); onLike?.(); }}
              aria-label="Conectar"
              aria-disabled={quotaReached || undefined}
              whileHover={HOVER}
              whileTap={TAP}
              className="flex items-center justify-center rounded-full transition-[filter,opacity]"
              style={{
                width: SIZE.primary, height: SIZE.primary,
                background: 'linear-gradient(135deg, #6C80FF 0%, #455BE8 100%)',
                border: '1.5px solid rgba(255,255,255,0.28)',
                boxShadow: '0 8px 28px rgba(69,91,232,0.55), inset 0 1px 0 rgba(255,255,255,0.3)',
                filter: quotaReached ? 'grayscale(0.7) brightness(0.8)' : 'none',
              }}
            >
              <ConnectIcon size={40} strokeWidth={2.3} className="text-white" />
            </motion.button>

            {likeQuota && (
              <span
                aria-label={`${likeQuota.used} de ${likeQuota.limit} conexiones hoy`}
                className="pointer-events-none absolute -right-2 -top-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums"
                style={{
                  background: quotaReached ? '#F59E0B' : 'rgba(8,12,24,0.92)',
                  color: quotaReached ? '#1F1300' : 'rgba(255,255,255,0.85)',
                  border: `1px solid ${quotaReached ? 'rgba(245,158,11,0.9)' : 'rgba(255,255,255,0.25)'}`,
                }}
              >
                {likeQuota.used}/{likeQuota.limit}
              </span>
            )}
          </div>
          <span className="text-[12px] font-semibold text-white">Conectar</span>
        </div>

        {/* Guardar — terciario; ámbar solo cuando ya está guardada */}
        <motion.button
          type="button"
          onClick={() => { buzz(); onSave?.(); }}
          aria-label={saved ? 'Guardada' : 'Guardar'}
          aria-pressed={saved}
          whileHover={HOVER}
          whileTap={TAP}
          className="flex items-center justify-center rounded-full transition-colors"
          style={{
            ...GLASS,
            width: SIZE.small, height: SIZE.small, marginTop: offset(SIZE.small),
            background: saved ? 'rgba(251,191,36,0.18)' : 'rgba(255,255,255,0.08)',
            border: `1.5px solid ${saved ? 'rgba(251,191,36,0.6)' : 'rgba(255,255,255,0.16)'}`,
            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
          }}
        >
          <SaveIcon
            size={24}
            strokeWidth={2.2}
            fill={saved ? 'currentColor' : 'none'}
            className={saved ? 'text-amber-400' : 'text-white/75'}
          />
        </motion.button>
      </div>
    </>
  );
}

export default ActionButtons;
