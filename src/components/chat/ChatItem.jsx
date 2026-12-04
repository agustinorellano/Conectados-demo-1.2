import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { Archive, Bookmark, FileText, Star, Users, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';

/* ── Relationship state ─────────────────────────────────────────── */
const STATE_CFG = {
  activo:      { color: '#10B981', label: 'Activa',          border: 'rgba(16,185,129,0.50)'  },
  pendiente:   { color: '#F59E0B', label: 'Pendiente',       border: 'rgba(245,158,11,0.50)'  },
  negociacion: { color: '#4A9FFF', label: 'En negociación',  border: 'rgba(74,159,255,0.50)'  },
  cerrado:     { color: '#6B7280', label: 'Cerrada',         border: 'rgba(107,114,128,0.40)' },
};

/* ── Last-action label (no emojis) ─────────────────────────────── */
const ACTION_PREFIX = {
  audio:    'Audio · ',
  task:     'Task creada · ',
  meeting:  'Reunión agendada · ',
  proposal: 'Propuesta enviada · ',
  note:     'Nota · ',
};

/* ── Gradient per company name ──────────────────────────────────── */
const GRAD = [
  ['#6D28D9','#8B5CF6'], ['#1D4ED8','#3B82F6'],
  ['#047857','#10B981'], ['#BE185D','#EC4899'],
  ['#0E7490','#06B6D4'], ['#4338CA','#6366F1'],
  ['#B45309','#F59E0B'], ['#0369A1','#0EA5E9'],
];
function grad(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  const [a, b] = GRAD[Math.abs(h) % GRAD.length];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

/* ═══════════════════════════════════════════════════════════════════
   ChatItem
═══════════════════════════════════════════════════════════════════ */
function ChatItem({
  conversation,
  isActive,
  onSelect,
  onArchive,
  onPin,
  onFavorite,
  isFavorite,
  isPinned,
}) {
  const x           = useMotionValue(0);
  const favOpacity  = useTransform(x, [0, 60],  [0, 1]);
  const archOpacity = useTransform(x, [-60, 0], [1, 0]);

  const timerRef       = useRef(null);
  const pressTriggered = useRef(false);
  const [contextMenu, setContextMenu] = useState(false);

  const {
    company, logo, sector, contact,
    lastMessage, lastInteraction,
    unread, score, businessState, isTeam,
    taskCount, proposalCount, lastMessageType,
  } = conversation;

  const cfg      = STATE_CFG[businessState] || STATE_CFG.pendiente;
  const initials = logo && /^[A-Z]{1,3}$/.test(logo)
    ? logo
    : company?.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '??';
  const prefix   = ACTION_PREFIX[lastMessageType] || '';
  const msgText  = lastMessage || contact || sector || '';

  const snap = () => animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 });

  const handleDragEnd = (_, info) => {
    if      (info.offset.x >  80) { onFavorite?.(conversation.id); }
    else if (info.offset.x < -80) { onArchive?.(conversation.id);  }
    snap();
  };

  const handlePointerDown = () => {
    pressTriggered.current = false;
    timerRef.current = window.setTimeout(() => {
      pressTriggered.current = true;
      setContextMenu(true);
    }, 520);
  };
  const cancelPress = () => { clearTimeout(timerRef.current); };
  const handleClick = () => {
    if (pressTriggered.current) { pressTriggered.current = false; return; }
    onSelect(conversation.id);
  };

  const ACTIONS = [
    { Icon: Star,     label: isFavorite ? 'Quitar dest.' : 'Destacar',  fn: () => { onFavorite?.(conversation.id); setContextMenu(false); } },
    { Icon: Bookmark, label: isPinned   ? 'Desanclar'   : 'Anclar',    fn: () => { onPin?.(conversation.id);      setContextMenu(false); } },
    { Icon: VolumeX,  label: 'Silenciar',                               fn: () => setContextMenu(false) },
    { Icon: Archive,  label: 'Archivar',                                fn: () => { onArchive?.(conversation.id);  setContextMenu(false); } },
  ];

  return (
    <div className="relative overflow-hidden rounded-[16px]">

      {/* Swipe reveal — Destacar */}
      <motion.div
        className="absolute inset-0 flex items-center rounded-[16px] pl-5"
        style={{
          background: 'linear-gradient(90deg, rgba(245,158,11,0.18) 0%, transparent 80%)',
          opacity: favOpacity, pointerEvents: 'none',
        }}>
        <Star className="h-4 w-4 text-amber-400" />
        <span className="ml-2 text-[12px] font-semibold text-amber-400">Destacar</span>
      </motion.div>

      {/* Swipe reveal — Archivar */}
      <motion.div
        className="absolute inset-0 flex items-center justify-end rounded-[16px] pr-5"
        style={{
          background: 'linear-gradient(270deg, rgba(107,114,128,0.18) 0%, transparent 80%)',
          opacity: archOpacity, pointerEvents: 'none',
        }}>
        <span className="mr-2 text-[12px] font-semibold text-(color:--ui-t3)">Archivar</span>
        <Archive className="h-4 w-4 text-(color:--ui-t3)" />
      </motion.div>

      {/* Main card */}
      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -120, right: 120 }}
        dragElastic={0.15}
        dragMomentum={false}
        onDragStart={cancelPress}
        onDragEnd={handleDragEnd}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        className="relative w-full cursor-pointer select-none"
      >
        <div
          className="flex items-center gap-3 rounded-[14px] px-3 py-3 transition-colors"
          style={isActive
            ? { background: 'rgba(74,159,255,0.08)', border: '1px solid rgba(74,159,255,0.16)' }
            : { background: 'transparent', border: '1px solid transparent' }}
        >
          {/* Avatar — neutro (la marca ya aporta el color); el estado va en la etiqueta */}
          <div
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full font-['Space_Grotesk'] text-[13px] font-bold"
            style={{
              background: 'var(--ui-s2)',
              border: '1px solid var(--ui-s3)',
              color: isTeam ? 'var(--ui-t2)' : 'var(--ui-t1)',
            }}
          >
            {isTeam ? <Users className="h-[18px] w-[18px]" /> : initials}
          </div>

          {/* Content */}
          <div className="min-w-0 flex-1">
            {/* Row 1: name + time (acento si hay no leídos) */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate text-[14px] font-semibold leading-tight text-(color:--ui-t1)">
                  {company}
                </p>
                {isFavorite && <Star className="h-2.5 w-2.5 shrink-0 fill-amber-400 text-amber-400" />}
              </div>
              <p className={`shrink-0 text-[11px] ${unread > 0 ? 'font-semibold' : ''}`}
                style={{ color: unread > 0 ? 'var(--ui-accent-text)' : 'var(--ui-t2)' }}>
                {lastInteraction}
              </p>
            </div>

            {/* Row 2: último mensaje + contador de no leídos */}
            <div className="mt-0.5 flex items-center gap-2">
              <p className={`line-clamp-1 flex-1 text-[12.5px] leading-snug ${
                unread > 0 ? 'font-medium text-(color:--ui-t1)' : 'text-(color:--ui-t3)'
              }`}>
                {prefix}{msgText || [sector, contact].filter(Boolean).join(' · ')}
              </p>
              {unread > 0 && (
                <span
                  aria-label={`${unread} sin leer`}
                  className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[#1871D8] px-1.5 text-[10px] font-bold tabular-nums text-white">
                  {unread}
                </span>
              )}
            </div>

            {/* Row 3: etapa de la alianza */}
            {!isTeam && (
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                style={{ background: `${cfg.color}1F`, color: cfg.color }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: cfg.color }} />
                {cfg.label}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Context menu */}
      {contextMenu && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="absolute inset-0 z-50 flex items-center justify-around rounded-[16px] px-3"
          style={{ background: 'rgba(10,15,30,0.95)', backdropFilter: 'blur(6px)', border: '1px solid var(--ui-s2)' }}
          onClick={() => setContextMenu(false)}>
          {ACTIONS.map(({ Icon, label, fn }) => (
            <button key={label} onClick={(e) => { e.stopPropagation(); fn(); }} type="button"
              className="flex flex-col items-center gap-1.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-(--ui-s1) transition hover:bg-(--ui-s3)">
                <Icon className="h-4 w-4 text-(color:--ui-t2)" />
              </div>
              <span className="text-[10px] font-medium text-(color:--ui-t2)">{label}</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default ChatItem;
