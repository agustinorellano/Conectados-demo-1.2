import { useEffect } from 'react';
import { Send, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ConnectIcon } from '../icons/ConnectIcons';

// Misma tipografía de sistema Apple que el resto de Explorar (SF Pro en Apple, Inter de respaldo)
const APPLE_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Inter', system-ui, sans-serif";

// Color por rubro: [inicio, fin] del degradé del avatar y tono de la mancha de fondo.
const SECTOR = {
  Indumentaria:        ['#9B8EC4', '#7B6BA8'],
  Belleza:             ['#E8C5D0', '#D4909A'],
  Cafeteria:           ['#A07850', '#6B4228'],
  Gastronomia:         ['#4A7A3C', '#2D5522'],
  Gimnasio:            ['#2C3E6B', '#1A2644'],
  Tecnologia:          ['#4A3AA8', '#2D1B69'],
  Floreria:            ['#8FB87A', '#5A8A44'],
  Moda:                ['#B09070', '#806040'],
  Bienestar:           ['#78A8C0', '#4A7890'],
  'Marketing Digital': ['#7B3FD0', '#4A2080'],
};
const FALLBACK = ['#6C80FF', '#455BE8'];
const colorsOf = (sector) => SECTOR[sector] || FALLBACK;

const TAG_LABEL = {
  espacio: 'Espacio físico', audiencia: 'Audiencia', producto: 'Producto', logistica: 'Logística',
  ventas: 'Ventas', visibilidad: 'Visibilidad', trafico: 'Tráfico', canales: 'Canales',
  branding: 'Branding', engagement: 'Engagement', clientes: 'Clientes',
};

const splitTags = (raw) => (typeof raw === 'string' ? raw.split(',').map(t => t.trim()).filter(Boolean) : []);
const label = (t) => TAG_LABEL[t] || t;
const overlap = (a, b) => a.filter(t => b.includes(t));

/**
 * Qué se aportan entre sí. Si hay cruce real (lo que uno ofrece es lo que el otro busca)
 * lo mostramos; si no, caemos en lo que ofrece y busca la empresa conectada.
 */
function buildReasons(myCompany, company) {
  const give = overlap(splitTags(myCompany?.offer), splitTags(company.seeking));
  const get = overlap(splitTags(company.offer), splitTags(myCompany?.seeking));
  const rows = [];
  if (give.length) rows.push({ who: 'Vos aportás', tags: give.map(label).slice(0, 3) });
  if (get.length) rows.push({ who: 'Ellos aportan', tags: get.map(label).slice(0, 3) });
  if (rows.length) return { rows, reciprocal: give.length > 0 && get.length > 0 };

  const offer = splitTags(company.offer).map(label).slice(0, 3);
  const seeking = splitTags(company.seeking).map(label).slice(0, 3);
  if (offer.length) rows.push({ who: 'Ofrece', tags: offer });
  if (seeking.length) rows.push({ who: 'Busca', tags: seeking });
  return { rows, reciprocal: false };
}

const initialsOf = (name = '') => name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

/* Partículas del instante de conexión: salen del punto de unión una sola vez. */
const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
  const r = 62 + (i % 3) * 16;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, s: 3 + (i % 3) };
});

function Avatar({ name, sector, image, from }) {
  const [a, b] = colorsOf(sector);
  const dir = from === 'left' ? -1 : 1;
  return (
    <motion.div
      initial={{ opacity: 0, x: dir * 70, scale: 0.85 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 17, stiffness: 150, delay: 0.12 }}
    >
      <div
        className="flex h-[96px] w-[96px] items-center justify-center overflow-hidden rounded-full text-[30px] font-bold text-white"
        style={{
          background: `linear-gradient(145deg, ${a}, ${b})`,
          fontFamily: APPLE_FONT, letterSpacing: '-0.02em',
          border: '3px solid #0E1428',
          boxShadow: `0 18px 40px ${b}66, inset 0 1px 0 rgba(255,255,255,0.3)`,
        }}
      >
        {image
          ? <img src={image} alt="" className="h-full w-full object-cover" draggable={false} />
          : initialsOf(name)}
      </div>
    </motion.div>
  );
}

function Blob({ color, side, reduce }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-[-40px] h-[230px] w-[230px] rounded-full blur-3xl"
      style={{ background: color, opacity: 0.5, [side]: '-70px' }}
      animate={reduce ? undefined : { x: side === 'left' ? [0, 46, 14, 0] : [0, -46, -14, 0], y: [0, 22, -8, 0], scale: [1, 1.12, 0.96, 1] }}
      transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

function MatchOverlay({ company, myCompany, onClose, onGoToChats }) {
  const reduce = useReducedMotion();
  const myName = myCompany?.name ?? 'Tu empresa';
  const mySector = myCompany?.sector ?? 'Tecnologia';

  useEffect(() => {
    if (!company) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [company, onClose]);

  const reasons = company ? buildReasons(myCompany, company) : { rows: [], reciprocal: false };

  return (
    <AnimatePresence>
      {company ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[60] flex items-center justify-center px-4"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          style={{ background: 'rgba(4,8,20,0.76)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Conexión con ${company.name}`}
        >
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative w-full max-w-[400px] overflow-hidden rounded-[36px] px-7 pb-6 pt-9"
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            style={{
              background: 'linear-gradient(180deg, rgba(22,29,54,0.96) 0%, rgba(10,14,30,0.98) 100%)',
              border: '1px solid rgba(255,255,255,0.09)',
              boxShadow: '0 40px 100px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.07)',
              fontFamily: APPLE_FONT,
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Manchas orgánicas: cada empresa aporta su color y se funden en el centro */}
            <Blob color={colorsOf(mySector)[0]} side="left" reduce={reduce} />
            <Blob color={colorsOf(company.sector)[0]} side="right" reduce={reduce} />

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/15"
              style={{ background: 'rgba(255,255,255,0.08)' }}
            >
              <X size={16} className="text-white/70" />
            </button>

            {/* Anillos entrelazados */}
            <div className="relative mx-auto flex h-[112px] items-center justify-center">
              <div className="relative flex items-center">
                <Avatar name={myName} sector={mySector} from="left" />
                <div className="-ml-7">
                  <Avatar name={company.name} sector={company.sector} image={company.gallery?.[0]} from="right" />
                </div>

                {/* Punto de unión: onda única + nudo de marca */}
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  {!reduce && (
                    <>
                      <motion.span
                        className="absolute -left-12 -top-12 h-24 w-24 rounded-full"
                        style={{ border: '2px solid rgba(143,162,255,0.8)' }}
                        initial={{ scale: 0.3, opacity: 0 }}
                        animate={{ scale: [0.3, 1.9], opacity: [0.9, 0] }}
                        transition={{ delay: 0.55, duration: 1.1, ease: 'easeOut' }}
                      />
                      {SPARKS.map((s, i) => (
                        <motion.span
                          key={i}
                          className="absolute rounded-full bg-white"
                          style={{ width: s.s, height: s.s, left: -s.s / 2, top: -s.s / 2 }}
                          initial={{ x: 0, y: 0, opacity: 0 }}
                          animate={{ x: s.x, y: s.y, opacity: [0, 1, 0] }}
                          transition={{ delay: 0.6, duration: 0.95, ease: 'easeOut' }}
                        />
                      ))}
                    </>
                  )}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, type: 'spring', damping: 12, stiffness: 220 }}
                    className="flex h-12 w-12 items-center justify-center rounded-full text-white"
                    style={{
                      background: 'linear-gradient(135deg, #6C80FF 0%, #455BE8 100%)',
                      border: '3px solid #0E1428',
                      boxShadow: '0 8px 26px rgba(69,91,232,0.6), inset 0 1px 0 rgba(255,255,255,0.3)',
                    }}
                  >
                    <ConnectIcon size={26} strokeWidth={2.3} />
                  </motion.div>
                </div>
              </div>
            </div>

            <p className="relative mt-3 text-center text-[13px] font-medium text-white/55">
              {myName} y {company.name}
            </p>

            {/* Mensaje */}
            <motion.div
              className="relative mt-5 text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.4, ease: 'easeOut' }}
            >
              <h3 className="text-[27px] font-bold leading-[1.12] text-white" style={{ letterSpacing: '-0.03em' }}>
                Hay una alianza posible
              </h3>
              <p className="mx-auto mt-2.5 max-w-[320px] text-[15px] leading-[1.5] text-white/60">
                {reasons.reciprocal
                  ? 'Lo que cada uno necesita, el otro lo tiene.'
                  : 'Armen una propuesta conjunta con valor real para los dos.'}
              </p>
            </motion.div>

            {/* Por qué encajan */}
            {reasons.rows.length > 0 && (
              <motion.div
                className="relative mt-5 space-y-2.5 rounded-[22px] p-4"
                style={{ background: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.07)' }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.4, ease: 'easeOut' }}
              >
                {reasons.rows.map(row => (
                  <div key={row.who} className="flex items-center gap-3">
                    <span className="w-[92px] shrink-0 text-[12.5px] font-medium text-white/50">{row.who}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {row.tags.map(t => (
                        <span key={t} className="rounded-full px-2.5 py-1 text-[12px] font-medium text-white"
                          style={{ background: 'rgba(108,128,255,0.2)', border: '1px solid rgba(108,128,255,0.35)' }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Acciones: una principal, una discreta */}
            <div className="relative mt-6">
              <button
                type="button"
                onClick={onGoToChats}
                className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-white transition hover:brightness-110 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, #6C80FF 0%, #455BE8 100%)',
                  boxShadow: '0 12px 30px rgba(69,91,232,0.5), inset 0 1px 0 rgba(255,255,255,0.28)',
                }}
              >
                <Send size={16} />
                Enviar propuesta
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-1.5 h-11 w-full rounded-full text-[14px] font-medium text-white/60 transition hover:text-white"
              >
                Seguir explorando
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default MatchOverlay;
