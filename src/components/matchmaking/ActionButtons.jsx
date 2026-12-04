import { motion } from 'framer-motion';
import { ConnectIcon, PassIcon, SaveIcon, ShopIcon, UndoIcon } from '../icons/ConnectIcons';

const BTN_SM = 'flex h-[52px] w-[52px] items-center justify-center rounded-full';
const BTN_LG = 'flex h-[64px] w-[64px] items-center justify-center rounded-full';

function ActionButtons({ onUndo, onSkip, onSave, onLike, onViewProfile, bottomOffset = 22 }) {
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
        className="absolute inset-x-0 bottom-0 z-50 flex items-center justify-center gap-4"
        style={{ paddingBottom: bottomOffset, paddingTop: '10px' }}
      >
        <motion.button type="button" onClick={onUndo} aria-label="Deshacer" whileHover={{ scale: 1.10 }} whileTap={{ scale: 0.86 }}
          className={BTN_SM}
          style={{ background: 'rgba(255,255,255,0.09)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1.5px solid rgba(255,255,255,0.18)', boxShadow: '0 4px 20px rgba(0,0,0,0.45)' }}>
          <UndoIcon size={20} className="text-white/70" strokeWidth={2} />
        </motion.button>

        <motion.button type="button" onClick={onSkip} aria-label="Pasar" whileHover={{ scale: 1.10 }} whileTap={{ scale: 0.86 }}
          className={BTN_LG}
          style={{ background: 'rgba(148,163,184,0.14)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1.5px solid rgba(148,163,184,0.40)', boxShadow: '0 4px 24px rgba(148,163,184,0.18)' }}>
          <PassIcon size={26} className="text-slate-300" strokeWidth={2.4} />
        </motion.button>

        <motion.button type="button" onClick={onSave} aria-label="Guardar" whileHover={{ scale: 1.10 }} whileTap={{ scale: 0.86 }}
          className={BTN_SM}
          style={{ background: 'rgba(251,191,36,0.12)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1.5px solid rgba(251,191,36,0.35)', boxShadow: '0 4px 20px rgba(0,0,0,0.45)' }}>
          <SaveIcon size={20} className="text-amber-400" strokeWidth={2} />
        </motion.button>

        <motion.button type="button" onClick={onLike} aria-label="Conectar" whileHover={{ scale: 1.10 }} whileTap={{ scale: 0.86 }}
          className={BTN_LG}
          style={{ background: 'rgba(99,120,255,0.18)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1.5px solid rgba(99,120,255,0.50)', boxShadow: '0 4px 24px rgba(69,91,232,0.30)' }}>
          <ConnectIcon size={28} className="text-[#8EA0FF]" strokeWidth={2} />
        </motion.button>

        <motion.button type="button" onClick={onViewProfile} aria-label="Ver perfil" whileHover={{ scale: 1.10 }} whileTap={{ scale: 0.86 }}
          className={BTN_SM}
          style={{ background: 'rgba(45,212,191,0.12)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1.5px solid rgba(45,212,191,0.32)', boxShadow: '0 4px 20px rgba(0,0,0,0.45)' }}>
          <ShopIcon size={20} className="text-teal-300" strokeWidth={2} />
        </motion.button>
      </div>
    </>
  );
}

export default ActionButtons;
