import { useState, useMemo, useCallback, useEffect } from 'react';
import { DialogScope } from '../shared/Dialog';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, X, Calendar, MessageSquare, TrendingUp, ArrowRight,
  Video, Target, DollarSign, CheckCircle2, Circle, Edit2, List,
  LayoutDashboard, Check, Activity, Zap, AlertTriangle, Globe,
  SlidersHorizontal,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// CONSTANTS — existing
// ---------------------------------------------------------------------------
const PARTNER_COLORS = {
  pink:    { bg: 'bg-pink-500/10',    text: 'text-pink-600',    ring: 'ring-pink-200' },
  blue:    { bg: 'bg-blue-500/10',    text: 'text-blue-600',    ring: 'ring-blue-200' },
  violet:  { bg: 'bg-violet-500/10',  text: 'text-violet-600',  ring: 'ring-violet-200' },
  amber:   { bg: 'bg-amber-500/10',   text: 'text-amber-600',   ring: 'ring-amber-200' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', ring: 'ring-emerald-200' },
  cyan:    { bg: 'bg-cyan-500/10',    text: 'text-cyan-600',    ring: 'ring-cyan-200' },
  slate:   { bg: 'bg-slate-500/10',   text: 'text-slate-600',   ring: 'ring-slate-200' },
};

const PRIORITY_STYLES = {
  urgente: { dot: 'bg-red-500',   badge: 'bg-red-50 text-red-600 ring-1 ring-red-200' },
  alta:    { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200' },
  media:   { dot: 'bg-blue-400',  badge: 'bg-blue-50 text-blue-600 ring-1 ring-blue-200' },
  baja:    { dot: 'bg-slate-300', badge: 'bg-slate-50 text-slate-500 ring-1 ring-slate-200' },
};

const PRIORITIES = ['urgente', 'alta', 'media', 'baja'];
const COMMERCIAL_STATUSES = ['negociación', 'activo', 'cerrado'];

const COLUMNS = [
  { key: 'backlog',     label: 'Backlog',      color: 'border-(--ui-s2)'    },
  { key: 'en_progreso', label: 'En Ejecución', color: 'border-blue-400/20' },
  { key: 'revision',    label: 'En Revisión',  color: 'border-amber-400/20'},
  { key: 'completado',  label: 'Cerrado ✓',    color: 'border-emerald-400/20' },
];

const PARTNERS_LIST       = ['Bloom Florería', 'Sushi Nakama', 'Luna Beauty', 'Core Wellness', 'Digital Craft', 'Café Patio'];
const PARTNER_COLOR_KEYS  = { 'Bloom Florería': 'pink', 'Sushi Nakama': 'brown', 'Luna Beauty': 'rose', 'Core Wellness': 'amber', 'Digital Craft': 'bronze', 'Café Patio': 'coffee' };
const PARTNER_INITIALS_MAP = { 'Bloom Florería': 'BF', 'Sushi Nakama': 'SN', 'Luna Beauty': 'LB', 'Core Wellness': 'CW', 'Digital Craft': 'DC', 'Café Patio': 'CP' };
const PARTNER_INIT_MAP = {
  'Bloom Florería': { initials: 'BF', colorKey: 'pink',   logoSrc: null },
  'Sushi Nakama':   { initials: 'SN', colorKey: 'brown',  logoSrc: '/logos/sushi-nakama.svg'  },
  'Luna Beauty':    { initials: 'LB', colorKey: 'rose',   logoSrc: '/logos/luna-beauty.svg'   },
  'Core Wellness':  { initials: 'CW', colorKey: 'amber',  logoSrc: null },
  'Digital Craft':  { initials: 'DC', colorKey: 'bronze', logoSrc: '/logos/digital-craft.svg' },
  'Café Patio':     { initials: 'CP', colorKey: 'coffee', logoSrc: '/logos/cafe-patio.svg'    },
};
const PARTNER_OPTIONS = PARTNERS_LIST;

// ---------------------------------------------------------------------------
// NEW — gradient map (Apple Watch icon aesthetic)
// ---------------------------------------------------------------------------
const LOGO_GRADIENTS = {
  // brand colors
  pink:    { a: '#FF2D78', b: '#FF6B9D', shadow: 'rgba(255,45,120,0.35)'  },
  // Sushi Nakama — deep red/crimson (enso circle brand)
  brown:   { a: '#7B1E1E', b: '#C0392B', shadow: 'rgba(192,57,43,0.38)'   },
  // Luna Beauty — rose gold
  rose:    { a: '#A0522D', b: '#C9956B', shadow: 'rgba(201,149,107,0.38)' },
  // Digital Craft — copper/bronze
  bronze:  { a: '#6D3A1F', b: '#B87333', shadow: 'rgba(184,115,51,0.38)'  },
  // Café Patio — warm coffee brown
  coffee:  { a: '#3D2008', b: '#7B4F2E', shadow: 'rgba(123,79,46,0.38)'   },
  // others
  amber:   { a: '#E8680A', b: '#FF9F0A', shadow: 'rgba(255,159,10,0.35)'  },
  cyan:    { a: '#0A7EA4', b: '#00C2E0', shadow: 'rgba(0,194,224,0.35)'   },
  emerald: { a: '#059669', b: '#34D399', shadow: 'rgba(52,211,153,0.3)'   },
  slate:   { a: '#475569', b: '#94A3B8', shadow: 'rgba(148,163,184,0.3)'  },
};

// Alliance operational status
const ALLIANCE_STATUS = {
  urgent:   { label: 'Urgente',      dot: '#EF4444', pulse: true  },
  active:   { label: 'Activa',       dot: '#10B981', pulse: true  },
  review:   { label: 'En revisión',  dot: '#F59E0B', pulse: false },
  planning: { label: 'Planificando', dot: '#3B82F6', pulse: false },
  closed:   { label: 'Cerrada',      dot: '#94A3B8', pulse: false },
};

// Instagram-Stories-style status ring colors
const STATUS_RING = {
  urgent:   { color: '#EF4444', glow: 'rgba(239,68,68,0.55)',   pulse: true  },
  active:   { color: '#10B981', glow: 'rgba(16,185,129,0.50)',  pulse: true  },
  review:   { color: '#F59E0B', glow: 'rgba(245,158,11,0.48)',  pulse: false },
  planning: { color: '#3B82F6', glow: 'rgba(59,130,246,0.42)',  pulse: false },
  closed:   { color: '#94A3B8', glow: 'rgba(148,163,184,0.28)', pulse: false },
};

// Organic (constellation-style) position offsets from center, per partner count
const ORGANIC_OFFSETS = {
  1: [[   0, -130]],
  2: [[ -85,  -95], [  85,  -95]],
  3: [[-105,  -70], [  90,  -85], [ -10,  125]],
  4: [[-115,  -60], [  55, -115], [ 120,   65], [ -60,  115]],
  5: [[-110,  -75], [  30, -130], [ 132,   -5], [  85,  110], [ -90,   85]],
  6: [[-115,  -90], [  25, -132], [ 132,  -15], [ 108,  108], [ -25,  130], [-128,   52]],
  7: [[-108,  -92], [  25, -140], [ 135,  -30], [ 135,   80], [  22,  142], [-108,   92], [-140,    0]],
  8: [[-100, -100], [   0, -145], [ 110,  -85], [ 145,   20], [ 100,  120], [   0,  152], [-112,  112], [-145,   10]],
};

function getAllianceStatus(opps) {
  const open = opps.filter(o => o.status !== 'completado');
  if (!open.length) return 'closed';
  if (open.some(o => o.priority === 'urgente')) return 'urgent';
  if (open.some(o => o.status === 'en_progreso')) return 'active';
  if (open.some(o => o.status === 'revision')) return 'review';
  return 'planning';
}

// ---------------------------------------------------------------------------
// MOCK DATA — unchanged
// ---------------------------------------------------------------------------
const MOCK_OPPORTUNITIES = [
  {
    id: 'op1', title: 'Campaña bundle primavera florería × moda',
    partner: { name: 'Bloom Florería', initials: 'BF', colorKey: 'pink' },
    type: 'colaboración', status: 'en_progreso', commercialStatus: 'activo',
    priority: 'urgente', estimatedValue: 85000, valueScale: 4,
    assignees: [{ name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }],
    dueDate: '12 May', isHighValue: true,
    fromMeeting: { title: 'Alliance Room #07', date: '6 May 2026', partner: 'Bloom Florería', participants: ['Agustín O.', 'Valentina Cruz', 'Marcos Linares'] },
    description: 'Co-branding primaveral entre florería y tienda de moda. Bundle de regalo + descuento cruzado en temporada alta. Meta: 300 tickets combinados.',
    subtasks: [
      { id: 's1-1', text: 'Definir packaging co-branded', done: true },
      { id: 's1-2', text: 'Acordar split de ingresos', done: true },
      { id: 's1-3', text: 'Diseñar flyer digital', done: false },
      { id: 's1-4', text: 'Lanzar campaña en RRSS', done: false },
    ],
    activity: [
      { id: 'a1-1', user: 'AO', action: 'movió la oportunidad a En Ejecución', time: 'Hace 2h' },
      { id: 'a1-2', user: 'VC', action: 'completó "Acordar split de ingresos"', time: 'Hace 5h' },
    ],
    comments: [{ id: 'c1-1', user: 'Agustín O.', initials: 'AO', text: 'Confirmamos el split 60/40 con Bloom. Avanzamos al diseño.', time: 'Hace 3h' }],
    results: { leads: 45, conversions: 12, revenue: 0 }, area: 'marketing', companyName: 'Bloom Florería',
  },
  {
    id: 'op2', title: 'Happy Hour conjunto viernes — café × co-working',
    partner: { name: 'Sushi Nakama', initials: 'SN', colorKey: 'blue' },
    type: 'evento', status: 'backlog', commercialStatus: 'negociación',
    priority: 'alta', estimatedValue: 42000, valueScale: 3,
    assignees: [{ name: 'Valentina Cruz', initials: 'VC', colorKey: 'violet' }, { name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }],
    dueDate: '20 May', isHighValue: false, fromMeeting: null,
    description: 'Evento mensual viernes tarde. Happy hour con descuento 20% para clientes de ambos negocios.',
    subtasks: [
      { id: 's2-1', text: 'Enviar propuesta a Sushi Nakama', done: false },
      { id: 's2-2', text: 'Definir fecha de lanzamiento', done: false },
      { id: 's2-3', text: 'Crear landing de evento', done: false },
    ],
    activity: [{ id: 'a2-1', user: 'VC', action: 'creó la oportunidad', time: 'Hace 1d' }],
    comments: [], results: { leads: 0, conversions: 0, revenue: 0 }, area: 'ventas', companyName: 'Sushi Nakama',
  },
  {
    id: 'op3', title: 'Paquete wellness + beauty — Luna × Core',
    partner: { name: 'Luna Beauty', initials: 'LB', colorKey: 'violet' },
    type: 'promoción', status: 'en_progreso', commercialStatus: 'activo',
    priority: 'alta', estimatedValue: 67000, valueScale: 4,
    assignees: [{ name: 'Marcos Linares', initials: 'ML', colorKey: 'cyan' }],
    dueDate: '18 May', isHighValue: true,
    fromMeeting: { title: 'Alliance Room #05', date: '28 Abr 2026', partner: 'Luna Beauty', participants: ['Agustín O.', 'Marcos Linares', 'Sofía Reyes'] },
    description: 'Bundle mensual: sesión de yoga + facial personalizado. Precio especial para clientas de ambas marcas.',
    subtasks: [
      { id: 's3-1', text: 'Estructurar precio de paquete', done: true },
      { id: 's3-2', text: 'Preparar contrato de colaboración', done: false },
      { id: 's3-3', text: 'Foto shoot producto', done: false },
      { id: 's3-4', text: 'Email marketing segmentado', done: false },
    ],
    activity: [
      { id: 'a3-1', user: 'ML', action: 'completó "Estructurar precio de paquete"', time: 'Hace 6h' },
      { id: 'a3-2', user: 'AO', action: 'agregó comentario', time: 'Hace 8h' },
    ],
    comments: [{ id: 'c3-1', user: 'Agustín O.', initials: 'AO', text: 'Luna confirmó que puede absorber 60 paquetes mensuales. Subimos la meta.', time: 'Hace 8h' }],
    results: { leads: 28, conversions: 7, revenue: 28000 }, area: 'marketing', companyName: 'Luna Beauty',
  },
  {
    id: 'op4', title: 'Pop-up tienda efímera centro comercial',
    partner: { name: 'Digital Craft', initials: 'DC', colorKey: 'cyan' },
    type: 'activación', status: 'revision', commercialStatus: 'activo',
    priority: 'urgente', estimatedValue: 120000, valueScale: 5,
    assignees: [{ name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }, { name: 'Sofía Reyes', initials: 'SR', colorKey: 'pink' }],
    dueDate: '10 May', isHighValue: true,
    fromMeeting: { title: 'Alliance Room #09', date: '5 May 2026', partner: 'Digital Craft', participants: ['Agustín O.', 'Sofía Reyes', 'Valentina Cruz'] },
    description: 'Pop-up de 4 días en Dot Baires. Espacio compartido con Digital Craft para demo de productos digitales + físicos.',
    subtasks: [
      { id: 's4-1', text: 'Reservar espacio en Dot', done: true },
      { id: 's4-2', text: 'Diseño de stand co-branded', done: true },
      { id: 's4-3', text: 'Contratar personal de promotoras', done: true },
      { id: 's4-4', text: 'Aprobación de materiales legales', done: false },
      { id: 's4-5', text: 'Campaña previa en redes', done: false },
    ],
    activity: [
      { id: 'a4-1', user: 'SR', action: 'envió a revisión', time: 'Hace 4h' },
      { id: 'a4-2', user: 'AO', action: 'completó "Contratar personal de promotoras"', time: 'Hace 1d' },
    ],
    comments: [{ id: 'c4-1', user: 'Sofía Reyes', initials: 'SR', text: 'Legales está revisando el contrato de Dot. Esperamos respuesta mañana.', time: 'Hace 4h' }],
    results: { leads: 80, conversions: 18, revenue: 54000 }, area: 'ventas', companyName: 'Digital Craft',
  },
  {
    id: 'op5', title: 'Descuento cruzado café × librería artesanal',
    partner: { name: 'Core Wellness', initials: 'CW', colorKey: 'amber' },
    type: 'promoción', status: 'completado', commercialStatus: 'cerrado',
    priority: 'media', estimatedValue: 30000, valueScale: 2,
    assignees: [{ name: 'Valentina Cruz', initials: 'VC', colorKey: 'violet' }],
    dueDate: '30 Abr', isHighValue: false, fromMeeting: null,
    description: 'Programa de descuento cruzado 15% entre clientes de café y librería. Duración: 30 días.',
    subtasks: [
      { id: 's5-1', text: 'Configurar cupones digitales', done: true },
      { id: 's5-2', text: 'Capacitar equipo de caja', done: true },
      { id: 's5-3', text: 'Medir resultados semana 1', done: true },
      { id: 's5-4', text: 'Cierre y reporte final', done: true },
    ],
    activity: [{ id: 'a5-1', user: 'VC', action: 'marcó como completado', time: 'Hace 3d' }],
    comments: [], results: { leads: 120, conversions: 44, revenue: 31200 }, area: 'marketing', companyName: 'Core Wellness',
  },
  {
    id: 'op6', title: 'Sorteo conjunto redes sociales mayo',
    partner: { name: 'Bloom Florería', initials: 'BF', colorKey: 'pink' },
    type: 'activación', status: 'backlog', commercialStatus: 'negociación',
    priority: 'media', estimatedValue: 22000, valueScale: 2,
    assignees: [{ name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }],
    dueDate: '25 May', isHighValue: false, fromMeeting: null,
    description: 'Sorteo colaborativo en Instagram y TikTok. Premio: gift box combinada de ambas marcas.',
    subtasks: [
      { id: 's6-1', text: 'Definir premio y bases del sorteo', done: false },
      { id: 's6-2', text: 'Diseñar piezas gráficas', done: false },
      { id: 's6-3', text: 'Publicar y gestionar interacciones', done: false },
    ],
    activity: [{ id: 'a6-1', user: 'AO', action: 'creó la oportunidad', time: 'Hace 2d' }],
    comments: [], results: { leads: 0, conversions: 0, revenue: 0 }, area: 'marketing', companyName: 'Bloom Florería',
  },
  {
    id: 'op7', title: 'Newsletter conjunto clientes B2B',
    partner: { name: 'Sushi Nakama', initials: 'SN', colorKey: 'blue' },
    type: 'colaboración', status: 'en_progreso', commercialStatus: 'activo',
    priority: 'baja', estimatedValue: 15000, valueScale: 1,
    assignees: [{ name: 'Valentina Cruz', initials: 'VC', colorKey: 'violet' }],
    dueDate: '31 May', isHighValue: false, fromMeeting: null,
    description: 'Newsletter mensual co-branded dirigido a bases de clientes B2B.',
    subtasks: [
      { id: 's7-1', text: 'Redactar contenido mes mayo', done: true },
      { id: 's7-2', text: 'Diseño del template', done: false },
      { id: 's7-3', text: 'Envío y tracking', done: false },
    ],
    activity: [{ id: 'a7-1', user: 'VC', action: 'redactó el contenido de mayo', time: 'Hace 1d' }],
    comments: [], results: { leads: 15, conversions: 3, revenue: 0 }, area: 'marketing', companyName: 'Sushi Nakama',
  },
  {
    id: 'op8', title: 'Experiencia wellness corporativa para empresas',
    partner: { name: 'Core Wellness', initials: 'CW', colorKey: 'amber' },
    type: 'evento', status: 'revision', commercialStatus: 'negociación',
    priority: 'alta', estimatedValue: 95000, valueScale: 4,
    assignees: [{ name: 'Marcos Linares', initials: 'ML', colorKey: 'cyan' }, { name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }],
    dueDate: '22 May', isHighValue: true, fromMeeting: null,
    description: 'Paquete wellness para empresas: taller de mindfulness + clases de yoga + snack saludable.',
    subtasks: [
      { id: 's8-1', text: 'Definir propuesta de valor corporativa', done: true },
      { id: 's8-2', text: 'Crear deck de presentación', done: true },
      { id: 's8-3', text: 'Presentar a 5 empresas piloto', done: false },
      { id: 's8-4', text: 'Cerrar primer contrato', done: false },
    ],
    activity: [{ id: 'a8-1', user: 'ML', action: 'envió a revisión después de presentación piloto', time: 'Hace 12h' }],
    comments: [{ id: 'c8-1', user: 'Marcos Linares', initials: 'ML', text: 'TechGroup SA mostró interés. Agendamos demo para el jueves.', time: 'Hace 12h' }],
    results: { leads: 12, conversions: 0, revenue: 0 }, area: 'ventas', companyName: 'Core Wellness',
  },
  {
    id: 'op9', title: 'Campaña Día del Libro — librería × café cultural',
    partner: { name: 'Digital Craft', initials: 'DC', colorKey: 'cyan' },
    type: 'evento', status: 'completado', commercialStatus: 'cerrado',
    priority: 'media', estimatedValue: 38000, valueScale: 3,
    assignees: [{ name: 'Sofía Reyes', initials: 'SR', colorKey: 'pink' }],
    dueDate: '23 Abr', isHighValue: false, fromMeeting: null,
    description: 'Evento especial Día del Libro: lecturas en vivo, firma de autores y café de autor. 200 asistentes.',
    subtasks: [
      { id: 's9-1', text: 'Contactar autores invitados', done: true },
      { id: 's9-2', text: 'Decoración y ambientación', done: true },
      { id: 's9-3', text: 'Cobertura en prensa local', done: true },
      { id: 's9-4', text: 'Post-evento y métricas', done: true },
    ],
    activity: [{ id: 'a9-1', user: 'SR', action: 'cerró la oportunidad con éxito', time: 'Hace 1sem' }],
    comments: [], results: { leads: 200, conversions: 68, revenue: 41200 }, area: 'marketing', companyName: 'Digital Craft',
  },
  {
    id: 'op10', title: 'Alianza delivery premium — restaurante × app',
    partner: { name: 'Sushi Nakama', initials: 'SN', colorKey: 'blue' },
    type: 'colaboración', status: 'backlog', commercialStatus: 'negociación',
    priority: 'alta', estimatedValue: 78000, valueScale: 4,
    assignees: [], dueDate: '15 Jun', isHighValue: true,
    fromMeeting: { title: 'Alliance Room #08', date: '1 May 2026', partner: 'Sushi Nakama', participants: ['Agustín O.', 'Valentina Cruz'] },
    description: 'Integración de delivery de alto valor: packaging premium co-branded, protocolo de entrega especial.',
    subtasks: [
      { id: 's10-1', text: 'Definir criterios de pedido premium', done: false },
      { id: 's10-2', text: 'Diseñar unboxing experience', done: false },
      { id: 's10-3', text: 'Negociar términos con plataformas', done: false },
    ],
    activity: [{ id: 'a10-1', user: 'AO', action: 'creó desde Alliance Room #08', time: 'Hace 5d' }],
    comments: [], results: { leads: 0, conversions: 0, revenue: 0 }, area: 'ventas', companyName: 'Sushi Nakama',
  },
  {
    id: 'op11', title: 'Programa de fidelidad unificado — app compartida',
    partner: { name: 'Luna Beauty', initials: 'LB', colorKey: 'violet' },
    type: 'colaboración', status: 'en_progreso', commercialStatus: 'activo',
    priority: 'alta', estimatedValue: 150000, valueScale: 5,
    assignees: [{ name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }, { name: 'Marcos Linares', initials: 'ML', colorKey: 'cyan' }],
    dueDate: '30 Jun', isHighValue: true, fromMeeting: null,
    description: 'Programa de puntos unificado entre 3+ marcas aliadas. App móvil con wallet de beneficios.',
    subtasks: [
      { id: 's11-1', text: 'Definir estructura de puntos y beneficios', done: true },
      { id: 's11-2', text: 'Brief para desarrollo de app', done: true },
      { id: 's11-3', text: 'MVP con 2 marcas piloto', done: false },
      { id: 's11-4', text: 'Beta testing con 100 usuarios', done: false },
      { id: 's11-5', text: 'Lanzamiento oficial', done: false },
    ],
    activity: [{ id: 'a11-1', user: 'ML', action: 'completó el brief de desarrollo', time: 'Hace 3d' }],
    comments: [{ id: 'c11-1', user: 'Agustín O.', initials: 'AO', text: 'Confirmamos presupuesto para el MVP. Arrancamos la semana que viene.', time: 'Hace 2d' }],
    results: { leads: 0, conversions: 0, revenue: 0 }, area: 'operaciones', companyName: 'Luna Beauty',
  },
  {
    id: 'op12', title: 'Capacitación ventas cruzadas equipo conjunto',
    partner: { name: 'Core Wellness', initials: 'CW', colorKey: 'amber' },
    type: 'activación', status: 'backlog', commercialStatus: 'negociación',
    priority: 'baja', estimatedValue: 18000, valueScale: 2,
    assignees: [{ name: 'Valentina Cruz', initials: 'VC', colorKey: 'violet' }],
    dueDate: '10 Jun', isHighValue: false, fromMeeting: null,
    description: 'Taller de ventas cruzadas para equipos de ambas empresas. Duración: 1 día.',
    subtasks: [
      { id: 's12-1', text: 'Diseñar contenido del taller', done: false },
      { id: 's12-2', text: 'Agendar fecha con Core Wellness', done: false },
    ],
    activity: [{ id: 'a12-1', user: 'VC', action: 'creó la oportunidad', time: 'Hace 4d' }],
    comments: [], results: { leads: 0, conversions: 0, revenue: 0 }, area: 'operaciones', companyName: 'Core Wellness',
  },
  {
    id: 'op13', title: 'Café del mes — edición especial co-branded con menu degustación',
    partner: { name: 'Café Patio', initials: 'CP', colorKey: 'coffee' },
    type: 'colaboración', status: 'en_progreso', commercialStatus: 'activo',
    priority: 'alta', estimatedValue: 55000, valueScale: 3,
    assignees: [{ name: 'Agustín O.', initials: 'AO', colorKey: 'emerald' }],
    dueDate: '18 May', isHighValue: false, fromMeeting: null,
    description: 'Café edición especial con packaging co-branded. Menú degustación con maridaje para eventos.',
    subtasks: [
      { id: 's13-1', text: 'Definir granos y blend especial', done: true },
      { id: 's13-2', text: 'Diseño de packaging co-branded', done: false },
      { id: 's13-3', text: 'Plan de distribución en puntos de venta', done: false },
    ],
    activity: [{ id: 'a13-1', user: 'AO', action: 'inició colaboración con Café Patio', time: 'Hace 3d' }],
    comments: [], results: { leads: 12, conversions: 4, revenue: 0 }, area: 'marketing', companyName: 'Café Patio',
  },
  {
    id: 'op14', title: 'Espacio de trabajo en Café Patio — coworking × cafetería',
    partner: { name: 'Café Patio', initials: 'CP', colorKey: 'coffee' },
    type: 'evento', status: 'backlog', commercialStatus: 'negociación',
    priority: 'media', estimatedValue: 38000, valueScale: 2,
    assignees: [{ name: 'Valentina Cruz', initials: 'VC', colorKey: 'violet' }],
    dueDate: '1 Jun', isHighValue: false, fromMeeting: null,
    description: 'Días de trabajo desde Café Patio con tarifa especial para clientes Top White. Incluye consumición.',
    subtasks: [
      { id: 's14-1', text: 'Negociar tarifa por día', done: false },
      { id: 's14-2', text: 'Comunicar beneficio a base de clientes', done: false },
    ],
    activity: [{ id: 'a14-1', user: 'VC', action: 'creó la oportunidad', time: 'Hace 1d' }],
    comments: [], results: { leads: 0, conversions: 0, revenue: 0 }, area: 'operaciones', companyName: 'Café Patio',
  },
];

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------
function adaptTask(t) {
  return {
    id: t.id, title: t.title,
    partner: { name: t.companyName || 'Sin partner', initials: (t.companyName || 'SP').slice(0, 2).toUpperCase(), colorKey: 'slate' },
    type: 'colaboración',
    status: t.status === 'pendiente' ? 'backlog' : t.status === 'en_progreso' ? 'en_progreso' : t.status === 'hecho' ? 'completado' : 'backlog',
    commercialStatus: 'activo', priority: t.priority || 'media', estimatedValue: 0, valueScale: 2,
    assignees: t.assignee_name ? [{ name: t.assignee_name, initials: t.assignee_name.slice(0, 2).toUpperCase(), colorKey: 'emerald' }] : [],
    dueDate: null, isHighValue: false, fromMeeting: null, description: '',
    subtasks: [], activity: [], comments: [], results: { leads: 0, conversions: 0, revenue: 0 },
    area: t.area || 'general', companyName: t.companyName || '',
  };
}

function fmtARS(n) {
  if (n >= 1000000) return '$' + (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return '$' + Math.round(n / 1000) + 'k';
  return '$' + n;
}

// ---------------------------------------------------------------------------
// BASE COMPONENTS
// ---------------------------------------------------------------------------
function Avatar({ initials, colorKey, size = 'sm' }) {
  const c = PARTNER_COLORS[colorKey] || PARTNER_COLORS.slate;
  const sz = size === 'lg' ? 'w-10 h-10 text-sm' : size === 'md' ? 'w-8 h-8 text-xs' : 'w-6 h-6 text-[10px]';
  return (
    <span className={`${sz} ${c.bg} ${c.text} ring-2 ${c.ring} inline-flex items-center justify-center rounded-full font-bold shrink-0`}>
      {initials}
    </span>
  );
}

function PriorityBadge({ priority, onClick }) {
  const s = PRIORITY_STYLES[priority] || PRIORITY_STYLES.baja;
  return (
    <button type="button" onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.badge} transition-opacity hover:opacity-80`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{priority}
    </button>
  );
}

// ---------------------------------------------------------------------------
// PARTNER LOGO — Apple Watch icon aesthetic (circular, gradient, shadow)
// ---------------------------------------------------------------------------
function PartnerLogo({ initials, colorKey, size = 'md', logoSrc }) {
  const g = LOGO_GRADIENTS[colorKey] || LOGO_GRADIENTS.slate;
  const sizeMap = {
    xl: { box: 64, text: 20, radius: 32 },
    lg: { box: 56, text: 17, radius: 28 },
    md: { box: 48, text: 15, radius: 24 },
    sm: { box: 40, text: 13, radius: 20 },
    xs: { box: 32, text: 11, radius: 16 },
  };
  const s = sizeMap[size] || sizeMap.md;
  const baseStyle = {
    width: s.box, height: s.box, borderRadius: s.radius,
    boxShadow: `0 4px 14px ${g.shadow}, 0 1px 3px rgba(0,0,0,0.18), inset 0 1px 1px rgba(255,255,255,0.22)`,
    overflow: 'hidden',
  };
  if (logoSrc) {
    return (
      <div className="shrink-0 select-none" style={baseStyle}>
        <img src={logoSrc} alt={initials} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    );
  }
  return (
    <div
      className="shrink-0 flex items-center justify-center font-['Space_Grotesk'] font-bold text-white select-none"
      style={{ ...baseStyle, background: `linear-gradient(145deg, ${g.a} 0%, ${g.b} 100%)`, fontSize: s.text }}
    >
      {initials}
    </div>
  );
}

// ---------------------------------------------------------------------------
// STATUS DOT — animated pulse for active/urgent alliances
// ---------------------------------------------------------------------------
function StatusDot({ status }) {
  const cfg = ALLIANCE_STATUS[status] || ALLIANCE_STATUS.planning;
  return (
    <div className="relative flex h-3 w-3 shrink-0 items-center justify-center">
      {cfg.pulse && (
        <motion.span
          className="absolute inline-flex h-full w-full rounded-full"
          style={{ backgroundColor: cfg.dot }}
          animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span className="relative h-2 w-2 rounded-full" style={{ backgroundColor: cfg.dot }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// ALLIANCE FEATURED CARD — full width, prominent
// ---------------------------------------------------------------------------
function AllianceFeaturedCard({ alliance, onOpen }) {
  const statusCfg = ALLIANCE_STATUS[alliance.status] || ALLIANCE_STATUS.planning;
  const isUrgent  = alliance.status === 'urgent';
  const g         = LOGO_GRADIENTS[alliance.colorKey] || LOGO_GRADIENTS.slate;

  return (
    <motion.article
      onClick={() => onOpen(alliance)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.18 }}
      className="relative overflow-hidden rounded-[24px] cursor-pointer"
      style={{
        background: 'rgba(20,30,48,0.95)',
        border: '1px solid var(--ui-s2)',
        boxShadow: isUrgent
          ? `0 0 0 1.5px rgba(239,68,68,0.25), 0 8px 32px rgba(20,30,48,0.1), 0 2px 8px rgba(20,30,48,0.06)`
          : `0 6px 28px rgba(20,30,48,0.09), 0 2px 6px rgba(20,30,48,0.05)`,
      }}
    >
      {/* Gradient header strip */}
      <div
        className="h-1.5 w-full"
        style={{ background: `linear-gradient(90deg, ${g.a}, ${g.b})` }}
      />

      <div className="p-5">
        {/* Top row: logo + name + value */}
        <div className="flex items-start gap-4 mb-4">
          <PartnerLogo initials={alliance.initials} colorKey={alliance.colorKey} size="lg" />
          <div className="flex-1 min-w-0">
            <h3 className="font-['Space_Grotesk'] text-[17px] font-bold text-[#141E30] leading-tight">
              {alliance.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <StatusDot status={alliance.status} />
              <span className="text-[12px] text-slate-400 font-medium">{statusCfg.label}</span>
              {isUrgent && (
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                  Requiere atención
                </span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-['Space_Grotesk'] text-[20px] font-bold text-emerald-600 leading-none">
              {fmtARS(alliance.totalValue)}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">valor estimado</p>
          </div>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: 'Oportunidades', value: alliance.opps.length,   color: 'text-[#141E30]' },
            { label: 'En ejecución',  value: alliance.activeCount,   color: 'text-blue-600'   },
            { label: 'Revenue real',  value: fmtARS(alliance.totalRevenue), color: 'text-emerald-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-[14px] bg-slate-50/80 px-3 py-2.5 text-center">
              <p className={`font-['Space_Grotesk'] text-[17px] font-bold leading-none ${color}`}>{value}</p>
              <p className="mt-1 text-[10px] font-medium text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Latest opportunity previews */}
        <div className="space-y-1.5">
          {alliance.opps.slice(0, 2).map(opp => {
            const ps = PRIORITY_STYLES[opp.priority] || PRIORITY_STYLES.baja;
            return (
              <div key={opp.id} className="flex items-center gap-2.5 rounded-[12px] bg-slate-50 px-3 py-2">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${ps.dot}`} />
                <p className="flex-1 truncate text-[12px] text-slate-600 font-medium">{opp.title}</p>
                {opp.dueDate && (
                  <span className="shrink-0 text-[10px] text-slate-400">{opp.dueDate}</span>
                )}
                {opp.fromMeeting && <span className="shrink-0 text-[11px]">🎥</span>}
              </div>
            );
          })}
          {alliance.opps.length > 2 && (
            <p className="text-center text-[11px] text-slate-400 pt-0.5">
              +{alliance.opps.length - 2} oportunidades más →
            </p>
          )}
        </div>

        {/* Tags row */}
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {alliance.hasHighValue && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">⚡ Alto valor</span>
          )}
          {alliance.hasFromMeeting && (
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-700">🎥 Alliance Room</span>
          )}
          <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
            Ver alianza →
          </span>
        </div>
      </div>
    </motion.article>
  );
}

// ---------------------------------------------------------------------------
// ALLIANCE COMPACT CARD — 2-col grid card
// ---------------------------------------------------------------------------
function AllianceCompactCard({ alliance, onOpen }) {
  const statusCfg = ALLIANCE_STATUS[alliance.status] || ALLIANCE_STATUS.planning;
  const isUrgent  = alliance.status === 'urgent';

  return (
    <motion.article
      onClick={() => onOpen(alliance)}
      whileHover={{ y: -3, boxShadow: '0 8px 28px rgba(20,30,48,0.12)' }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.15 }}
      className="relative overflow-hidden rounded-[20px] bg-white cursor-pointer p-4 flex flex-col gap-3"
      style={{
        boxShadow: isUrgent
          ? '0 0 0 1.5px rgba(239,68,68,0.2), 0 4px 16px rgba(20,30,48,0.08)'
          : '0 2px 12px rgba(20,30,48,0.07), 0 1px 3px rgba(20,30,48,0.05)',
        minHeight: 160,
      }}
    >
      {/* Logo + status dot */}
      <div className="flex items-start justify-between">
        <PartnerLogo initials={alliance.initials} colorKey={alliance.colorKey} size="md" />
        <StatusDot status={alliance.status} />
      </div>

      {/* Name + status */}
      <div className="flex-1">
        <h3 className="font-['Space_Grotesk'] text-[13px] font-bold text-[#141E30] leading-snug">
          {alliance.name}
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5">{statusCfg.label}</p>
      </div>

      {/* Bottom metrics */}
      <div className="flex items-end justify-between">
        <div>
          <p className="font-['Space_Grotesk'] text-[18px] font-bold text-[#141E30] leading-none">
            {alliance.opps.length}
          </p>
          <p className="text-[10px] text-slate-400">opps</p>
        </div>
        {alliance.totalValue > 0 && (
          <p className="text-[12px] font-bold text-emerald-600">{fmtARS(alliance.totalValue)}</p>
        )}
      </div>

      {/* Badges */}
      <div className="flex gap-1 flex-wrap -mt-1">
        {alliance.hasHighValue  && <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">⚡</span>}
        {alliance.hasFromMeeting && <span className="rounded-full bg-violet-50  px-1.5 py-0.5 text-[9px] font-semibold text-violet-700">🎥</span>}
        {isUrgent               && <span className="rounded-full bg-red-50     px-1.5 py-0.5 text-[9px] font-semibold text-red-700">🔴</span>}
      </div>
    </motion.article>
  );
}

// ---------------------------------------------------------------------------
// ALLIANCE ICON ITEM — circular logo with Instagram Stories status ring
// ---------------------------------------------------------------------------
function AllianceIconItem({ alliance, onOpen, size = 64 }) {
  const g       = LOGO_GRADIENTS[alliance.colorKey] || LOGO_GRADIENTS.slate;
  const ring    = STATUS_RING[alliance.status]       || STATUS_RING.planning;
  const pInfo   = PARTNER_INIT_MAP[alliance.name];
  const logoSrc = pInfo?.logoSrc || null;
  // Outer wrapper includes ring gap (3px) + ring (2.5px) on each side
  const outer   = size + 11;

  return (
    <motion.button
      onClick={() => onOpen(alliance)}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', damping: 20, stiffness: 400 }}
      className="flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
    >
      {/* Ring wrapper */}
      <div className="relative" style={{ width: outer, height: outer }}>
        {/* Status ring — breathing glow for active/urgent */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            border: `2px solid ${ring.color}`,
            boxShadow: `0 0 0 1px ${ring.glow}, 0 0 10px ${ring.glow}`,
          }}
          animate={ring.pulse ? {
            boxShadow: [
              `0 0 0 1px ${ring.glow}, 0 0 7px  ${ring.glow}`,
              `0 0 0 2px ${ring.glow}, 0 0 18px ${ring.glow}`,
              `0 0 0 1px ${ring.glow}, 0 0 7px  ${ring.glow}`,
            ],
          } : undefined}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Icon centered inside ring (4px gap) */}
        <div className="absolute" style={{ inset: 5, borderRadius: '50%', overflow: 'hidden' }}>
          {logoSrc ? (
            <img
              src={logoSrc} alt={alliance.name}
              style={{
                width: '100%', height: '100%', objectFit: 'cover', display: 'block',
                boxShadow: `0 4px 14px ${g.shadow}, 0 2px 6px rgba(0,0,0,0.18)`,
              }}
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{
                background: `linear-gradient(145deg, ${g.a} 0%, ${g.b} 100%)`,
                boxShadow: `0 4px 14px ${g.shadow}, inset 0 1px 1px var(--ui-t3)`,
              }}
            >
              <span
                className="font-['Space_Grotesk'] font-bold text-white select-none"
                style={{ fontSize: size * 0.27 }}
              >
                {alliance.initials}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Name label */}
      <p
        className="text-center font-medium text-[#1A1A1A] leading-tight"
        style={{ fontSize: 10, maxWidth: outer + 8, lineHeight: '1.3' }}
      >
        {alliance.name}
      </p>
    </motion.button>
  );
}

// ---------------------------------------------------------------------------
// ALLIANCE ECOSYSTEM — organic constellation layout
// ---------------------------------------------------------------------------
const MY_BRAND = { name: 'Top White', initials: 'TW', colorKey: 'slate' };

// Micro-action buttons placed along spokes (toIdx = index of partner)
const MICRO_ACTIONS = [
  { toIdx: 0, Icon: MessageSquare, color: '#8B5CF6', label: 'Chat'      },
  { toIdx: 2, Icon: TrendingUp,    color: '#10B981', label: 'Analytics' },
  { toIdx: 4, Icon: Zap,           color: '#F59E0B', label: 'IA'        },
];

function AllianceEcosystem({ allianceGroups, onOpen }) {
  const W        = 340;
  const H        = 430;
  const CX       = W / 2;
  const CY       = 205;
  const HUB_SIZE = 76;
  const ICON_SIZE = 58;
  const ICON_OUTER = ICON_SIZE + 11; // matches ring wrapper size in AllianceIconItem

  if (allianceGroups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <div className="text-5xl">🤝</div>
        <p className="text-[15px] font-semibold text-slate-600">Sin alianzas activas</p>
        <p className="text-[13px] text-slate-400">Ajustá los filtros o creá una nueva alianza</p>
      </div>
    );
  }

  const N       = allianceGroups.length;
  const offsets = ORGANIC_OFFSETS[Math.min(N, 8)] || ORGANIC_OFFSETS[6];

  // Absolute center coords of each partner icon
  const partnerCenters = offsets.slice(0, N).map(([dx, dy]) => ({
    x: CX + dx,
    y: CY + dy,
  }));

  return (
    <div className="flex flex-col items-center pb-28 pt-4">
      <div className="relative" style={{ width: W, height: H }}>

        {/* ── SVG layer: connection lines ── */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={W} height={H}
        >
          {/* Spoke lines — center to each partner (gentle bezier curve) */}
          {partnerCenters.map((pt, i) => {
            const mx  = (CX + pt.x) / 2;
            const my  = (CY + pt.y) / 2;
            const dx  = pt.x - CX;
            const dy  = pt.y - CY;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            // Perpendicular nudge for the soft curve
            const cpx = mx - (dy / len) * 18;
            const cpy = my + (dx / len) * 18;
            return (
              <path
                key={`spoke-${i}`}
                d={`M ${CX} ${CY} Q ${cpx} ${cpy} ${pt.x} ${pt.y}`}
                fill="none"
                stroke="#141E30"
                strokeWidth={1}
                strokeOpacity={0.07}
                strokeDasharray="3 6"
              />
            );
          })}

          {/* Cross-connections between adjacent partners — lends "network" feel */}
          {partnerCenters.length >= 3 && (
            [[0, 1], [1, 2], [Math.max(N - 1, 0), 0]].map(([a, b], i) => {
              const pa = partnerCenters[a];
              const pb = partnerCenters[b];
              if (!pa || !pb || a === b) return null;
              // Arc curving gently toward center
              const cpx = (pa.x + pb.x) / 2 + (CX - (pa.x + pb.x) / 2) * 0.25;
              const cpy = (pa.y + pb.y) / 2 + (CY - (pa.y + pb.y) / 2) * 0.25;
              return (
                <path
                  key={`cross-${i}`}
                  d={`M ${pa.x} ${pa.y} Q ${cpx} ${cpy} ${pb.x} ${pb.y}`}
                  fill="none"
                  stroke="#1871D8"
                  strokeWidth={1}
                  strokeOpacity={0.065}
                  strokeDasharray="2 7"
                />
              );
            })
          )}
        </svg>

        {/* ── Hub — my brand (center) ── */}
        <motion.div
          className="absolute flex flex-col items-center gap-1.5"
          style={{ left: CX - HUB_SIZE / 2, top: CY - HUB_SIZE / 2 - 8 }}
          initial={{ scale: 0.55, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 18, stiffness: 280, delay: 0.04 }}
        >
          <div
            className="flex items-center justify-center font-['Space_Grotesk'] font-bold text-white select-none"
            style={{
              width: HUB_SIZE, height: HUB_SIZE, borderRadius: '50%',
              background: 'linear-gradient(145deg, #141E30 0%, #35577D 100%)',
              boxShadow: '0 8px 28px rgba(20,30,48,0.45), 0 2px 8px rgba(20,30,48,0.25), inset 0 1px 1px var(--ui-s3)',
              fontSize: 22,
            }}
          >
            TW
          </div>
          <p className="text-center font-semibold text-[#141E30]" style={{ fontSize: 10, letterSpacing: '0.04em' }}>
            Top White
          </p>
        </motion.div>

        {/* ── Partner nodes ── */}
        {allianceGroups.map((alliance, i) => {
          const pt = partnerCenters[i];
          if (!pt) return null;
          return (
            <motion.div
              key={alliance.name}
              className="absolute"
              // Center the icon wrapper (ICON_OUTER wide) + shift up ~14px to leave room for label
              style={{ left: pt.x - ICON_OUTER / 2, top: pt.y - ICON_OUTER / 2 - 14 }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.09 + i * 0.07, type: 'spring', damping: 16, stiffness: 280 }}
            >
              <AllianceIconItem alliance={alliance} onOpen={onOpen} size={ICON_SIZE} />
            </motion.div>
          );
        })}

        {/* ── Micro-action buttons (glassmorphism, on select spokes) ── */}
        {MICRO_ACTIONS.map(({ toIdx, Icon, color }) => {
          const pt = partnerCenters[toIdx];
          if (!pt) return null;
          // Position at ~42% of the way from center to partner
          const bx = CX + (pt.x - CX) * 0.42;
          const by = CY + (pt.y - CY) * 0.42;
          return (
            <motion.button
              key={`micro-${toIdx}`}
              type="button"
              className="absolute flex items-center justify-center rounded-full"
              style={{
                left: bx - 12, top: by - 12,
                width: 24, height: 24,
                background: 'rgba(255,255,255,0.82)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: `1px solid ${color}28`,
                boxShadow: `0 2px 8px rgba(0,0,0,0.09), 0 0 0 1px ${color}18`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + toIdx * 0.08, type: 'spring', damping: 18, stiffness: 340 }}
              whileHover={{ scale: 1.22, boxShadow: `0 4px 14px rgba(0,0,0,0.12), 0 0 0 2px ${color}40` }}
              whileTap={{ scale: 0.88 }}
            >
              <Icon style={{ width: 11, height: 11, color }} strokeWidth={2.2} />
            </motion.button>
          );
        })}
      </div>

      {/* ── Footer: count + status legend ── */}
      <p className="mt-1 text-[11px] font-medium text-slate-400">
        {N} alianza{N !== 1 ? 's' : ''} · sistema vivo
      </p>

      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 px-8">
        {(['active', 'review', 'planning', 'urgent'] ).map((key) => {
          const r = STATUS_RING[key];
          const label = ALLIANCE_STATUS[key]?.label || key;
          return (
            <div key={key} className="flex items-center gap-1.5">
              <div
                className="h-2 w-2 rounded-full"
                style={{ background: r.color, boxShadow: `0 0 5px ${r.glow}` }}
              />
              <span className="text-[10px] text-slate-400">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ALLIANCE DETAIL SHEET — bottom sheet opened when tapping an alliance card
// ---------------------------------------------------------------------------
function AllianceDetailSheet({ alliance, onClose, onOpenOpp }) {
  const [activeTab, setActiveTab] = useState('activas');
  const statusCfg = ALLIANCE_STATUS[alliance.status] || ALLIANCE_STATUS.planning;

  const tabs = [
    { key: 'activas',  label: 'En ejecución', filter: o => o.status === 'en_progreso' },
    { key: 'revision', label: 'En revisión',  filter: o => o.status === 'revision'    },
    { key: 'backlog',  label: 'Backlog',       filter: o => o.status === 'backlog'     },
    { key: 'cerradas', label: 'Cerradas',      filter: o => o.status === 'completado'  },
  ];

  const activeTabDef = tabs.find(t => t.key === activeTab) || tabs[0];
  const tabOpps = alliance.opps.filter(activeTabDef.filter);
  const totalRevenue = alliance.opps.reduce((s, o) => s + o.results.revenue, 0);

  return (
    <DialogScope label={`Alianza con ${alliance.name ?? 'la empresa'}`} onClose={onClose}>
      <motion.div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-[28px] bg-white"
        style={{ maxHeight: '88vh' }}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="h-1 w-10 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div className="flex items-center gap-4 px-5 pt-2 pb-4 shrink-0 border-b border-slate-100">
          <PartnerLogo initials={alliance.initials} colorKey={alliance.colorKey} size="lg" />
          <div className="flex-1 min-w-0">
            <h2 className="font-['Space_Grotesk'] text-[18px] font-bold text-[#141E30] leading-tight">
              {alliance.name}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <StatusDot status={alliance.status} />
              <span className="text-[12px] text-slate-400">{statusCfg.label}</span>
            </div>
          </div>
          <button
            onClick={onClose} type="button"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-2 px-5 py-4 shrink-0 border-b border-slate-100">
          {[
            { label: 'Oportunidades', value: alliance.opps.length,        color: 'text-[#141E30]' },
            { label: 'En ejecución',  value: alliance.activeCount,        color: 'text-blue-600'   },
            { label: 'Revenue',       value: fmtARS(totalRevenue),        color: 'text-emerald-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-[14px] bg-slate-50 px-3 py-2.5 text-center">
              <p className={`font-['Space_Grotesk'] text-[18px] font-bold leading-none ${color}`}>{value}</p>
              <p className="mt-1 text-[10px] font-medium text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] shrink-0">
          {tabs.map(tab => {
            const count = alliance.opps.filter(tab.filter).length;
            const isActive = activeTab === tab.key;
            return (
              <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                  isActive ? 'bg-[#141E30] text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 text-[10px] ${isActive ? 'text-(color:--ui-t2)' : 'text-slate-400'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Opportunity list */}
        <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-3">
          <AnimatePresence initial={false}>
            {tabOpps.map(opp => (
              <motion.div key={opp.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <OpportunityCard opp={opp} onOpen={opp => { onClose(); onOpenOpp(opp); }} />
              </motion.div>
            ))}
          </AnimatePresence>
          {tabOpps.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-[13px] text-slate-400">Sin oportunidades en este estado</p>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 px-5 py-4 border-t border-slate-100 shrink-0">
          <button type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-[14px] bg-violet-50 py-3 text-[13px] font-semibold text-violet-700 transition hover:bg-violet-100">
            <Video className="h-4 w-4" /> Alliance Room
          </button>
          <button type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-[14px] bg-[#141E30] py-3 text-[13px] font-semibold text-white transition hover:bg-[#1A2C45]">
            <Plus className="h-4 w-4" /> Nueva oportunidad
          </button>
        </div>
      </motion.div>
    </DialogScope>
  );
}

// ---------------------------------------------------------------------------
// EXPANDABLE FAB — Lucide icons, no emoji, no "Nueva alianza"
// ---------------------------------------------------------------------------
const FAB_OPTIONS = [
  { Icon: Target,       label: 'Nueva oportunidad', action: 'opportunity', accent: '#141E30' },
  { Icon: Calendar,     label: 'Agendar reunión',   action: 'meeting',     accent: '#1871D8' },
  { Icon: CheckCircle2, label: 'Nueva tarea',       action: 'task',        accent: '#059669' },
];

function ExpandableFAB({ onAction }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-[90px] right-5 z-30 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open && FAB_OPTIONS.map((opt, i) => (
          <motion.button
            key={opt.label}
            initial={{ opacity: 0, x: 12, scale: 0.88 }}
            animate={{ opacity: 1, x: 0,  scale: 1    }}
            exit={{ opacity: 0, x: 8, scale: 0.88 }}
            transition={{ delay: (FAB_OPTIONS.length - 1 - i) * 0.05, type: 'spring', damping: 22, stiffness: 380 }}
            onClick={() => { onAction(opt.action); setOpen(false); }}
            type="button"
            className="flex items-center gap-3 whitespace-nowrap rounded-[18px] px-4 py-2.5 text-[13px] font-semibold text-[#141E30]"
            style={{
              background: 'rgba(255,255,255,0.96)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              boxShadow: '0 6px 24px rgba(20,30,48,0.14), 0 1px 4px rgba(20,30,48,0.08)',
              border: '1px solid rgba(20,30,48,0.07)',
            }}
          >
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ background: `${opt.accent}14` }}
            >
              <opt.Icon className="h-3.5 w-3.5" style={{ color: opt.accent }} strokeWidth={2} />
            </div>
            {opt.label}
          </motion.button>
        ))}
      </AnimatePresence>

      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[-1]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main FAB button */}
      <motion.button
        type="button"
        onClick={() => setOpen(v => !v)}
        animate={{ rotate: open ? 45 : 0 }}
        transition={{ type: 'spring', damping: 18, stiffness: 320 }}
        whileTap={{ scale: 0.92 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#141E30] text-white"
        style={{ boxShadow: '0 8px 32px rgba(20,30,48,0.38), 0 2px 8px rgba(20,30,48,0.22), inset 0 1px 0 var(--ui-s2)' }}
      >
        <Plus className="h-6 w-6" />
      </motion.button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FILTER DROPDOWN — glass button + slide-down panel (replaces QuickFilterBar + StatusTabs)
// ---------------------------------------------------------------------------
const QUICK_FILTER_OPTIONS = [
  { id: 'high_value',    Icon: Zap,          label: 'Alto valor'    },
  { id: 'high_priority', Icon: AlertTriangle, label: 'Urgente'       },
  { id: 'from_meeting',  Icon: Video,         label: 'Alliance Room' },
];

const STATUS_FILTER_OPTIONS = [
  { key: 'all',    label: 'Todos'        },
  { key: 'active', label: 'En ejecución' },
  { key: 'review', label: 'En revisión'  },
  { key: 'closed', label: 'Cerrado'      },
];

function FilterDropdown({ quickFilter, setQuickFilter, statusFilter, setStatusFilter }) {
  const [open, setOpen] = useState(false);

  const activeCount = (quickFilter !== null ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);
  const clearAll    = () => { setQuickFilter(null); setStatusFilter('all'); };

  return (
    <div className="relative shrink-0">
      {/* Trigger button */}
      <motion.button
        type="button"
        onClick={() => setOpen(v => !v)}
        whileTap={{ scale: 0.94 }}
        className="relative flex h-11 w-11 items-center justify-center rounded-[16px] transition-all"
        style={{
          background: open ? 'rgba(20,30,48,0.90)' : 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: `1px solid ${open ? 'transparent' : 'rgba(20,30,48,0.09)'}`,
          boxShadow: open
            ? '0 4px 20px rgba(20,30,48,0.25)'
            : '0 2px 8px rgba(20,30,48,0.07)',
          color: open ? 'white' : '#374151',
        }}
      >
        <SlidersHorizontal className="h-4 w-4" />
        {activeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1871D8] text-[9px] font-bold text-(color:--ui-t1) shadow-sm">
            {activeCount}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-[39]"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            {/* Dropdown panel */}
            <motion.div
              className="absolute right-0 z-40 mt-2 overflow-hidden rounded-[20px] bg-white"
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0,  scale: 1    }}
              exit={{ opacity: 0, y: -6, scale: 0.96    }}
              transition={{ type: 'spring', damping: 24, stiffness: 400 }}
              style={{
                width: 216,
                border: '1px solid rgba(20,30,48,0.08)',
                boxShadow: '0 20px 60px rgba(20,30,48,0.14), 0 4px 16px rgba(20,30,48,0.08)',
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Quick filter section */}
              <div className="px-4 pb-3 pt-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.20em] text-slate-400">Tipo</p>
                <div className="space-y-0.5">
                  {QUICK_FILTER_OPTIONS.map(({ id, Icon, label }) => {
                    const isActive = quickFilter === id;
                    return (
                      <button key={id} type="button"
                        onClick={() => setQuickFilter(isActive ? null : id)}
                        className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-[13px] font-medium transition-all"
                        style={{
                          background: isActive ? 'rgba(20,30,48,0.06)' : 'transparent',
                          color: isActive ? '#141E30' : '#64748B',
                        }}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="flex-1 text-left">{label}</span>
                        {isActive && <Check className="h-3 w-3 text-[#1871D8]" strokeWidth={2.8} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mx-4 border-t border-slate-100" />

              {/* Status section */}
              <div className="px-4 pb-3 pt-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.20em] text-slate-400">Estado</p>
                <div className="space-y-0.5">
                  {STATUS_FILTER_OPTIONS.map(({ key, label }) => {
                    const isActive = statusFilter === key;
                    return (
                      <button key={key} type="button"
                        onClick={() => { setStatusFilter(key); }}
                        className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-[13px] font-medium transition-all"
                        style={{
                          background: isActive ? 'rgba(20,30,48,0.06)' : 'transparent',
                          color: isActive ? '#141E30' : '#64748B',
                        }}
                      >
                        <span className="flex-1 text-left">{label}</span>
                        {isActive && <Check className="h-3 w-3 text-[#1871D8]" strokeWidth={2.8} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeCount > 0 && (
                <>
                  <div className="mx-4 border-t border-slate-100" />
                  <div className="px-4 pb-3 pt-2">
                    <button type="button" onClick={clearAll}
                      className="flex w-full items-center justify-center gap-1.5 rounded-[12px] py-2 text-[12px] font-semibold text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
                    >
                      <X className="h-3 w-3" /> Limpiar filtros
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// VIEW TOGGLE — Ecosistema | Kanban | Compacta
// ---------------------------------------------------------------------------
const VIEW_OPTIONS = [
  { key: 'ecosystem', Icon: Globe,          label: 'Alianzas' },
  { key: 'kanban',    Icon: LayoutDashboard, label: 'Kanban'   },
  { key: 'compact',   Icon: List,            label: 'Lista'    },
];

function ViewToggle({ view, setView }) {
  const { t } = useTheme();
  return (
    <div className="flex shrink-0 gap-0.5 rounded-[12px] p-1" style={{ background: t.surface }}>
      {VIEW_OPTIONS.map(({ key, Icon, label }) => (
        <button key={key} type="button" onClick={() => setView(key)}
          className="flex items-center gap-1 rounded-[9px] px-2 py-1.5 text-[11px] font-semibold transition-all"
          style={view === key
            ? { background: t.panelBg, color: t.text1, boxShadow: '0 1px 3px rgba(0,0,0,0.10)' }
            : { color: t.text3 }
          }
        >
          <Icon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// OPPORTUNITY CARD — clean (unchanged)
// ---------------------------------------------------------------------------
function OpportunityCard({ opp, onOpen }) {
  const { t } = useTheme();
  const pc = PARTNER_COLORS[opp.partner.colorKey] || PARTNER_COLORS.slate;
  const ps = PRIORITY_STYLES[opp.priority] || PRIORITY_STYLES.baja;
  const completedSubtasks = opp.subtasks.filter(s => s.done).length;
  const totalSubtasks = opp.subtasks.length;

  return (
    <motion.article
      onClick={() => onOpen(opp)}
      whileHover={{ y: -2, boxShadow: `0 8px 28px ${t.panelBorder}` }}
      transition={{ duration: 0.15 }}
      className="rounded-[20px] p-4 shadow-sm cursor-pointer select-none"
      style={{ background: t.panelBg, border: `1px solid ${t.surfaceBorder}` }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Avatar initials={opp.partner.initials} colorKey={opp.partner.colorKey} size="sm" />
        <span className={`text-xs font-semibold truncate ${pc.text}`}>{opp.partner.name}</span>
        <div className="ml-auto flex items-center gap-1.5 shrink-0">
          {opp.isHighValue && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              <Zap className="h-2.5 w-2.5" /> Alto valor
            </span>
          )}
          {opp.fromMeeting && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
              <Video className="h-2.5 w-2.5" /> Room
            </span>
          )}
        </div>
      </div>
      <h3 className="text-[14px] font-semibold leading-snug mb-1" style={{ color: t.text1 }}>{opp.title}</h3>
      {opp.estimatedValue > 0
        ? <p className="text-[13px] font-bold text-emerald-700 mb-3">{fmtARS(opp.estimatedValue)} est.</p>
        : <p className="text-[12px] mb-3 truncate" style={{ color: t.text3 }}>{opp.description || 'Sin descripción'}</p>
      }
      {totalSubtasks > 0 && (
        <div className="mb-3">
          <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: t.surface }}>
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }} />
          </div>
          <p className="mt-1 text-[10px]" style={{ color: t.text3 }}>{completedSubtasks}/{totalSubtasks} tareas</p>
        </div>
      )}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${ps.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${ps.dot}`} />{opp.priority}
        </span>
        {opp.dueDate && <span className="flex items-center gap-1 text-[11px]" style={{ color: t.text3 }}><Calendar className="w-3 h-3" />{opp.dueDate}</span>}
        <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold ${
          opp.commercialStatus === 'activo'      ? 'bg-emerald-50 text-emerald-700' :
          opp.commercialStatus === 'negociación' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'
        }`}>{opp.commercialStatus}</span>
      </div>
    </motion.article>
  );
}

// ---------------------------------------------------------------------------
// NEW CARD FORM
// ---------------------------------------------------------------------------
function NewCardForm({ status, onCancel, onCreate }) {
  const [title, setTitle]           = useState('');
  const [partnerName, setPartnerName] = useState(PARTNER_OPTIONS[0]);
  const [type, setType]             = useState('colaboración');
  const [valor, setValor]           = useState('');
  const [priority, setPriority]     = useState('media');

  const handleCreate = () => {
    if (!title.trim()) return;
    const pi = PARTNER_INIT_MAP[partnerName] || { initials: partnerName.slice(0, 2).toUpperCase(), colorKey: 'slate' };
    onCreate({
      id: `op-${Date.now()}`, title: title.trim(),
      partner: { name: partnerName, ...pi }, type, status,
      commercialStatus: 'negociación', priority, estimatedValue: parseInt(valor) || 0,
      valueScale: 2, assignees: [], dueDate: null, isHighValue: false, fromMeeting: null,
      description: '', subtasks: [],
      activity: [{ id: `a-${Date.now()}`, user: 'AO', action: 'creó la oportunidad', time: 'Ahora' }],
      comments: [], results: { leads: 0, conversions: 0, revenue: 0 }, area: 'general', companyName: partnerName,
    });
  };

  return (
    <div className="space-y-3">
      <input autoFocus value={title} onChange={e => setTitle(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleCreate()} placeholder="Título de la oportunidad"
        className="w-full rounded-[14px] border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
      <div className="grid grid-cols-2 gap-2">
        <select value={partnerName} onChange={e => setPartnerName(e.target.value)}
          className="rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:outline-none">
          {PARTNER_OPTIONS.map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={type} onChange={e => setType(e.target.value)}
          className="rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:outline-none">
          {['colaboración', 'evento', 'promoción', 'activación'].map(t => <option key={t}>{t}</option>)}
        </select>
        <input type="number" value={valor} onChange={e => setValor(e.target.value)} placeholder="Valor estimado"
          className="rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:outline-none"
        />
        <select value={priority} onChange={e => setPriority(e.target.value)}
          className="rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:outline-none">
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="flex gap-2 pt-1">
        <button type="button" onClick={handleCreate}
          className="flex-1 rounded-[14px] bg-[#141E30] py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A2C45]">
          Crear oportunidad
        </button>
        <button type="button" onClick={onCancel}
          className="flex-1 rounded-[14px] border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition">
          Cancelar
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// NEW CARD MODAL
// ---------------------------------------------------------------------------
function NewCardModal({ onClose, onCreate, defaultStatus }) {
  return (
    <DialogScope label="Nueva tarjeta" onClose={onClose}>
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm md:items-center md:p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        className="w-full rounded-t-[24px] bg-white p-6 shadow-2xl md:max-w-md md:rounded-[24px]"
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-['Space_Grotesk'] text-lg font-bold text-slate-800">Nueva oportunidad</h3>
          <button type="button" onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>
        <NewCardForm status={defaultStatus || 'backlog'} onCancel={onClose}
          onCreate={card => { onCreate(card); onClose(); }}
        />
      </motion.div>
    </div>
    </DialogScope>
  );
}

// ---------------------------------------------------------------------------
// FILTER PILLS — for kanban/compact views
// ---------------------------------------------------------------------------
function FilterPills({ partnerFilter, setPartnerFilter, quickFilter, setQuickFilter, priorityFilter, setPriorityFilter }) {
  const activeCount = [partnerFilter, quickFilter, priorityFilter !== 'all' ? priorityFilter : null].filter(Boolean).length;
  const clearAll = () => { setPartnerFilter(null); setQuickFilter(null); setPriorityFilter('all'); };

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] shrink-0">
      {PARTNERS_LIST.map(name => {
        const ck = PARTNER_COLOR_KEYS[name];
        const initials = PARTNER_INITIALS_MAP[name];
        const isActive = partnerFilter === name;
        return (
          <button key={name} type="button"
            onClick={() => setPartnerFilter(isActive ? null : name)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all ${
              isActive ? 'bg-[#141E30] text-white shadow-sm' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${PARTNER_COLORS[ck]?.bg || ''}`} />
            {initials}
          </button>
        );
      })}
      {false && [
        { id: 'high_value',    label: 'Alto valor'  },
        { id: 'high_priority', label: 'Urgente'      },
        { id: 'from_meeting',  label: 'Alliance'     },
      ].map(({ id, label }) => (
        <button key={id} type="button"
          onClick={() => setQuickFilter(quickFilter === id ? null : id)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all ${
            quickFilter === id ? 'bg-[#141E30] text-white shadow-sm' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          {label}
        </button>
      ))}
      {activeCount > 0 && (
        <button type="button" onClick={clearAll}
          className="shrink-0 flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-[12px] font-semibold text-slate-500 transition hover:bg-slate-200">
          <X className="h-3 w-3" /> Limpiar
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// MOBILE KANBAN
// ---------------------------------------------------------------------------
function MobileKanban({ filtered, onOpen, onAddCard }) {
  const [activeTab, setActiveTab] = useState('backlog');
  const tabCards = useMemo(() => filtered.filter(o => o.status === activeTab), [filtered, activeTab]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] shrink-0">
        {COLUMNS.map(({ key, label }) => {
          const count = filtered.filter(o => o.status === key).length;
          const isActive = activeTab === key;
          return (
            <button key={key} type="button" onClick={() => setActiveTab(key)}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                isActive ? 'bg-[#141E30] text-white shadow-sm' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {label}
              <span className={`ml-1.5 text-[11px] font-normal ${isActive ? 'text-(color:--ui-t2)' : 'text-slate-400'}`}>{count}</span>
            </button>
          );
        })}
      </div>
      <div className="flex-1 overflow-y-auto space-y-3 pb-4">
        <AnimatePresence initial={false}>
          {tabCards.map(opp => (
            <motion.div key={opp.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <OpportunityCard opp={opp} onOpen={onOpen} />
            </motion.div>
          ))}
        </AnimatePresence>
        {tabCards.length === 0 && (
          <div className="rounded-[20px] border border-dashed border-slate-200 bg-white py-12 text-center">
            <p className="text-sm font-medium text-slate-400">Sin oportunidades</p>
            <p className="mt-1 text-xs text-slate-300">Usá el botón + para crear una</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// KANBAN BOARD (desktop)
// ---------------------------------------------------------------------------
function KanbanBoard({ filtered, onDrop, onOpen, onAddCard }) {
  const [dragOver, setDragOver] = useState(null);
  const [addingTo, setAddingTo] = useState(null);

  const handleDrop = (e, colKey) => {
    e.preventDefault(); setDragOver(null);
    const id = e.dataTransfer.getData('text/plain');
    if (id) onDrop(id, colKey);
  };

  return (
    <div className="flex flex-1 gap-4 overflow-x-auto overflow-y-hidden pb-1">
      {COLUMNS.map(({ key, label, color }) => {
        const cards = filtered.filter(o => o.status === key);
        const isOver = dragOver === key;
        return (
          <div key={key}
            onDragOver={e => { e.preventDefault(); setDragOver(key); }}
            onDragLeave={() => setDragOver(null)}
            onDrop={e => handleDrop(e, key)}
            className={`flex flex-col rounded-[20px] border ${color} min-w-[260px] w-[260px] shrink-0 transition-all ${isOver ? 'ring-2 ring-blue-400 ring-offset-2' : ''}`}
            style={{ background: 'rgba(14,20,40,0.90)' }}
          >
            <div className={`flex items-center justify-between rounded-t-[20px] border-b px-4 py-3 ${color}`}
              style={{ background: 'rgba(20,30,48,0.95)' }}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-(color:--ui-t1)">{label}</span>
                <span className="rounded-full bg-(--ui-s2) px-2 py-0.5 text-[11px] font-bold text-(color:--ui-t2)">{cards.length}</span>
              </div>
              <button type="button" onClick={() => setAddingTo(addingTo === key ? null : key)}
                className="p-1 rounded-lg hover:bg-(--ui-s2) transition text-(color:--ui-t3) hover:text-(color:--ui-t2)">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 p-4">
              <AnimatePresence>
                {addingTo === key && (
                  <motion.div key="new-form" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <div className="rounded-[16px] border border-slate-200 bg-white p-3 shadow-sm">
                      <NewCardForm status={key} onCancel={() => setAddingTo(null)}
                        onCreate={card => { onAddCard(card); setAddingTo(null); }} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {cards.length === 0 && addingTo !== key
                ? <div className="rounded-[16px] border border-dashed border-slate-200 bg-white/50 p-5 text-center"><p className="text-xs text-slate-400">Arrastrá una oportunidad aquí</p></div>
                : cards.map(opp => (
                    <div key={opp.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain', opp.id)}>
                      <OpportunityCard opp={opp} onOpen={onOpen} />
                    </div>
                  ))
              }
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// LIST VIEW
// ---------------------------------------------------------------------------
function ListView({ filtered, onOpen }) {
  return (
    <div className="flex-1 overflow-y-auto rounded-[24px] bg-white ring-1 ring-slate-100 shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            {['Oportunidad', 'Partner', 'Estado', 'Prioridad', 'Valor est.', 'Vence'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filtered.map(opp => {
            const colLabel = COLUMNS.find(c => c.key === opp.status)?.label || opp.status;
            const ps = PRIORITY_STYLES[opp.priority] || PRIORITY_STYLES.baja;
            return (
              <tr key={opp.id} onClick={() => onOpen(opp)}
                className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition">
                <td className="px-4 py-3 font-medium text-slate-800 max-w-[220px]">
                  <p className="truncate">{opp.title}</p>
                  {opp.fromMeeting && <span className="inline-flex items-center gap-1 text-[10px] font-medium text-violet-600"><Video className="h-2.5 w-2.5" /> Alliance Room</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <Avatar initials={opp.partner.initials} colorKey={opp.partner.colorKey} size="sm" />
                    <span className="text-xs text-slate-600 whitespace-nowrap">{opp.partner.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="rounded-full bg-blue-50 text-blue-700 px-2 py-0.5 text-[10px] font-medium">{colLabel}</span></td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${ps.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${ps.dot}`} />{opp.priority}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                  {opp.estimatedValue > 0 ? fmtARS(opp.estimatedValue) : '—'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{opp.dueDate || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {filtered.length === 0 && (
        <div className="py-12 text-center text-slate-400"><p className="text-sm">No hay oportunidades con los filtros actuales.</p></div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RIGHT PANEL (desktop)
// ---------------------------------------------------------------------------
const ALERTS = [
  { id: 'al1', Icon: AlertTriangle, label: 'Campaña Luna Beauty sin actividad 7 días', oppId: 'op3', severity: 'warning' },
  { id: 'al2', Icon: Zap,           label: 'Cotización Sushi Nakama vence mañana',     oppId: 'op2', severity: 'danger'  },
  { id: 'al3', Icon: TrendingUp,    label: '3 oportunidades listas para cerrar',       oppId: null,  severity: 'info'    },
];
const PARTNER_METRICS = [
  { name: 'Bloom Florería', initials: 'BF', colorKey: 'pink',   opps: 3, revenue: 120000 },
  { name: 'Sushi Nakama',   initials: 'SN', colorKey: 'blue',   opps: 2, revenue: 65000  },
  { name: 'Luna Beauty',    initials: 'LB', colorKey: 'violet', opps: 2, revenue: 40000  },
];

function RightPanel({ opportunities, onFilterMetric, onOpenAlert }) {
  const totalRevenue   = opportunities.reduce((sum, o) => sum + o.results.revenue, 0);
  const activeCount    = opportunities.filter(o => o.status === 'en_progreso').length;
  const highValueCount = opportunities.filter(o => o.isHighValue).length;

  return (
    <aside className="w-[260px] shrink-0 space-y-4 overflow-y-auto">
      <div className="rounded-[20px] bg-white ring-1 ring-slate-100 shadow-sm p-5">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Resumen</p>
        <div className="space-y-2">
          {[
            { label: 'Revenue generado', value: fmtARS(totalRevenue), sub: '↑ +18% este mes', filter: 'revenue', color: 'emerald' },
            { label: 'En ejecución',     value: String(activeCount),  sub: 'oportunidades',    filter: 'active',  color: 'blue'    },
            { label: 'Alto valor',        value: String(highValueCount), sub: 'oportunidades',  filter: 'high_value', color: 'amber' },
          ].map(({ label, value, sub, filter, color }) => (
            <button key={filter} type="button" onClick={() => onFilterMetric(filter)}
              className={`w-full flex items-center justify-between rounded-[14px] bg-${color}-50 ring-1 ring-${color}-100 px-3 py-2.5 hover:ring-${color}-300 transition`}>
              <div className="text-left">
                <p className={`text-[11px] text-${color}-600 font-medium`}>{label}</p>
                <p className={`text-lg font-bold text-${color}-700`}>{value}</p>
              </div>
              <p className={`text-[10px] text-${color}-400`}>{sub}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-[20px] bg-white ring-1 ring-slate-100 shadow-sm p-5">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Alertas</p>
        <ul className="space-y-2">
          {ALERTS.map(alert => (
            <li key={alert.id}>
              <div className={`flex items-start gap-2 rounded-[14px] p-2.5 ${
                alert.severity === 'danger'  ? 'bg-red-50 ring-1 ring-red-100' :
                alert.severity === 'warning' ? 'bg-amber-50 ring-1 ring-amber-100' : 'bg-blue-50 ring-1 ring-blue-100'
              }`}>
                <alert.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${
                  alert.severity === 'danger'  ? 'text-red-500' :
                  alert.severity === 'warning' ? 'text-amber-500' : 'text-blue-500'
                }`} />
                <p className="flex-1 text-xs leading-snug text-slate-600">{alert.label}</p>
                {alert.oppId && (
                  <button type="button" onClick={() => onOpenAlert(alert.oppId)}
                    className="text-[10px] font-semibold text-blue-600 whitespace-nowrap hover:underline">Ver</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-[20px] bg-white ring-1 ring-slate-100 shadow-sm p-5">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Partners activos</p>
        <ul className="space-y-1">
          {PARTNER_METRICS.map(({ name, initials, colorKey, opps, revenue }) => (
            <li key={name}>
              <button type="button" onClick={() => onFilterMetric(`partner:${name}`)}
                className="flex w-full items-center gap-2.5 rounded-[14px] px-2 py-2 hover:bg-slate-50 transition">
                <PartnerLogo initials={initials} colorKey={colorKey} size="xs" />
                <div className="flex-1 min-w-0 text-left">
                  <p className="truncate text-xs font-semibold text-slate-700">{name}</p>
                  <p className="text-[10px] text-slate-400">{opps} opps · {fmtARS(revenue)}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------
// CARD DETAIL MODAL — unchanged
// ---------------------------------------------------------------------------
function CardDetailModal({ opp, onClose }) {
  const [tab, setTab]                     = useState(opp._openTab || 'resumen');
  const [title, setTitle]                 = useState(opp.title);
  const [editingTitle, setEditingTitle]   = useState(false);
  const [description, setDescription]    = useState(opp.description);
  const [subtasks, setSubtasks]           = useState(opp.subtasks);
  const [newSubtask, setNewSubtask]       = useState('');
  const [comments, setComments]           = useState(opp.comments);
  const [activity, setActivity]           = useState(opp.activity);
  const [commentText, setCommentText]     = useState('');
  const [results, setResults]             = useState(opp.results);
  const [editingResults, setEditingResults] = useState(false);
  const [resultsForm, setResultsForm]     = useState({ ...opp.results });
  const [priority, setPriority]           = useState(opp.priority);
  const [commercialStatus, setCommercialStatus] = useState(opp.commercialStatus);

  const completedCount = subtasks.filter(s => s.done).length;
  const toggleSubtask  = id => setSubtasks(prev => prev.map(s => s.id === id ? { ...s, done: !s.done } : s));
  const addSubtask     = () => { if (!newSubtask.trim()) return; setSubtasks(prev => [...prev, { id: `s-${Date.now()}`, text: newSubtask.trim(), done: false }]); setNewSubtask(''); };
  const addComment     = () => {
    if (!commentText.trim()) return;
    const entry = { id: `c-${Date.now()}`, user: 'Agustín O.', initials: 'AO', text: commentText.trim(), time: 'Ahora' };
    setComments(prev => [...prev, entry]);
    setActivity(prev => [...prev, { id: `a-${Date.now()}`, user: 'AO', action: `comentó: "${commentText.trim().slice(0, 40)}"`, time: 'Ahora' }]);
    setCommentText('');
  };
  const saveResults   = () => { setResults(resultsForm); setEditingResults(false); };
  const cyclePriority = () => { const idx = PRIORITIES.indexOf(priority); setPriority(PRIORITIES[(idx + 1) % PRIORITIES.length]); };
  const cycleStatus   = () => { const idx = COMMERCIAL_STATUSES.indexOf(commercialStatus); setCommercialStatus(COMMERCIAL_STATUSES[(idx + 1) % COMMERCIAL_STATUSES.length]); };

  const tabs = ['resumen', 'subtareas', 'actividad', 'resultados'];

  return (
    <DialogScope label={`Detalle de ${opp.title ?? 'la tarjeta'}`} onClose={onClose}>
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }} transition={{ duration: 0.2 }}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 rounded-t-[28px] border-b border-slate-100 bg-white p-6 pb-4">
          <div className="flex items-start gap-3">
            <PartnerLogo initials={opp.partner.initials} colorKey={opp.partner.colorKey} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs font-medium text-slate-400">{opp.partner.name}</p>
              {editingTitle ? (
                <input autoFocus value={title} onChange={e => setTitle(e.target.value)}
                  onBlur={() => setEditingTitle(false)} onKeyDown={e => e.key === 'Enter' && setEditingTitle(false)}
                  className="w-full border-b-2 border-blue-400 bg-transparent text-xl font-bold text-slate-800 outline-none"
                />
              ) : (
                <h2 className="cursor-text text-xl font-bold leading-tight text-slate-800 hover:text-blue-700 transition"
                  onClick={() => setEditingTitle(true)}>
                  {title} <Edit2 className="inline h-3.5 w-3.5 ml-1 text-slate-300" />
                </h2>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <PriorityBadge priority={priority} onClick={cyclePriority} />
                <button type="button" onClick={cycleStatus}
                  className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200 hover:opacity-80 transition">
                  {commercialStatus}
                </button>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs capitalize text-slate-500">{opp.type}</span>
              </div>
            </div>
            <button type="button" onClick={onClose} className="ml-2 shrink-0 rounded-full p-2 text-slate-400 transition hover:bg-slate-100">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-4 flex gap-1 border-b border-slate-100">
            {tabs.map(t => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`rounded-t-lg px-4 py-2 text-sm font-medium capitalize transition ${
                  tab === t ? 'border-b-2 border-[#141E30] text-[#141E30]' : 'text-slate-400 hover:text-slate-600'
                }`}>{t}</button>
            ))}
          </div>
        </div>

        <div className="space-y-5 p-6">
          {tab === 'resumen' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">Descripción</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
                  className="w-full resize-none rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">Responsables</label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {opp.assignees.map(a => (
                      <div key={a.name} className="flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1">
                        <Avatar initials={a.initials} colorKey={a.colorKey} size="sm" />
                        <span className="text-xs text-slate-600">{a.name}</span>
                      </div>
                    ))}
                    <button type="button" className="rounded-full border border-dashed border-slate-300 px-2 py-1 text-[10px] text-slate-400 hover:border-slate-400">+ Agregar</button>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">Detalles</label>
                  <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" /><span>{opp.dueDate || 'Sin fecha'}</span></div>
                    <div className="flex items-center gap-2"><Target className="h-4 w-4 text-slate-400" /><span className="capitalize">{opp.type}</span></div>
                    <div className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-slate-400" /><span className="font-semibold text-emerald-700">{fmtARS(opp.estimatedValue)}</span></div>
                  </div>
                </div>
              </div>
              {opp.fromMeeting && (
                <div className="rounded-[16px] bg-violet-50 p-4 ring-1 ring-violet-200">
                  <div className="flex items-start gap-3">
                    <Video className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-violet-800">Origen: {opp.fromMeeting.title} · {opp.fromMeeting.date}</p>
                      <p className="mt-0.5 text-xs text-violet-600">
                        {opp.fromMeeting.partner} — {opp.fromMeeting.participants.map(p => p.split(' ').map(w => w[0]).join('')).join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'subtareas' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">Completadas {completedCount}/{subtasks.length}</span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: subtasks.length ? `${(completedCount / subtasks.length) * 100}%` : '0%' }} />
                </div>
              </div>
              <ul className="space-y-2">
                {subtasks.map(s => (
                  <li key={s.id}>
                    <button type="button" onClick={() => toggleSubtask(s.id)}
                      className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-slate-50 transition">
                      {s.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : <Circle className="h-4 w-4 shrink-0 text-slate-300" />}
                      <span className={`text-sm ${s.done ? 'line-through text-slate-400' : 'text-slate-700'}`}>{s.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2 pt-2">
                <input value={newSubtask} onChange={e => setNewSubtask(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSubtask()}
                  placeholder="+ Nueva subtarea"
                  className="flex-1 rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
                <button type="button" onClick={addSubtask}
                  className="rounded-[14px] bg-[#141E30] px-3 py-2 text-white transition hover:bg-[#1A2C45]">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {tab === 'actividad' && (
            <div className="space-y-4">
              <ul className="space-y-3">
                {activity.map(a => (
                  <li key={a.id} className="flex items-start gap-3">
                    <Avatar initials={a.user} colorKey="emerald" size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700"><span className="font-semibold">{a.user}</span> {a.action}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{a.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {comments.length > 0 && (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {comments.map(c => (
                    <div key={c.id} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                      <Avatar initials={c.initials} colorKey="emerald" size="sm" />
                      <div>
                        <p className="text-xs font-semibold text-slate-700">{c.user}</p>
                        <p className="text-sm text-slate-600">{c.text}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{c.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <textarea value={commentText} onChange={e => setCommentText(e.target.value)} rows={2}
                  placeholder="Agregar comentario..."
                  className="flex-1 resize-none rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
                <button type="button" onClick={addComment} disabled={!commentText.trim()}
                  className="rounded-[14px] bg-[#141E30] px-3 text-white transition hover:bg-[#1A2C45] disabled:opacity-40">
                  <MessageSquare className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {tab === 'resultados' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Leads',        key: 'leads',       icon: Target,    color: 'blue'    },
                  { label: 'Conversiones', key: 'conversions', icon: TrendingUp, color: 'emerald' },
                  { label: 'Ingresos',     key: 'revenue',     icon: DollarSign, color: 'amber'   },
                ].map(({ label, key, icon: Icon, color }) => (
                  <div key={key} className={`rounded-[16px] bg-${color}-50 p-4 ring-1 ring-${color}-200 text-center`}>
                    <Icon className={`mx-auto mb-2 h-5 w-5 text-${color}-500`} />
                    <p className={`text-2xl font-bold text-${color}-700`}>{key === 'revenue' ? fmtARS(results[key]) : results[key]}</p>
                    <p className={`mt-1 text-xs text-${color}-500`}>{label}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-[16px] bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="mb-3 text-sm font-semibold text-slate-600">Proyectado vs real</p>
                <div className="flex items-center justify-between text-sm">
                  <div><p className="text-xs text-slate-400">Proyectado</p><p className="font-bold text-slate-700">{fmtARS(opp.estimatedValue)}</p></div>
                  <ArrowRight className="h-4 w-4 text-slate-300" />
                  <div><p className="text-xs text-slate-400">Real</p><p className="font-bold text-emerald-700">{fmtARS(results.revenue)}</p></div>
                  <div><p className="text-xs text-slate-400">Ejecución</p><p className="font-bold text-blue-700">{opp.estimatedValue > 0 ? `${Math.round((results.revenue / opp.estimatedValue) * 100)}%` : '—'}</p></div>
                </div>
              </div>
              {editingResults ? (
                <div className="space-y-3 rounded-[16px] border border-blue-200 bg-blue-50 p-4">
                  <p className="text-sm font-semibold text-blue-800">Actualizar métricas</p>
                  <div className="grid grid-cols-3 gap-2">
                    {['leads', 'conversions', 'revenue'].map(key => (
                      <div key={key}>
                        <label className="mb-1 block text-[10px] font-medium capitalize text-blue-600">{key}</label>
                        <input type="number" value={resultsForm[key]}
                          onChange={e => setResultsForm(prev => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))}
                          className="w-full rounded-lg border border-blue-200 bg-white px-2 py-1.5 text-sm text-slate-700 focus:outline-none" />
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={saveResults} className="flex-1 rounded-xl bg-blue-600 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition">Guardar</button>
                    <button type="button" onClick={() => setEditingResults(false)} className="flex-1 rounded-xl border border-blue-200 py-1.5 text-xs text-blue-600 hover:bg-white transition">Cancelar</button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setEditingResults(true)}
                  className="w-full rounded-[16px] border border-dashed border-slate-300 py-3 text-sm font-medium text-slate-500 hover:border-blue-300 hover:text-blue-600 transition">
                  Actualizar métricas
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
    </DialogScope>
  );
}

// ---------------------------------------------------------------------------
// WORKPLACE VIEW — MAIN
// ---------------------------------------------------------------------------
function WorkplaceView({ currentArea = 'general', onTaskMove, tasks = [], pendingOpportunity = null, onOpportunityAdded }) {
  const { t } = useTheme();
  const [opportunities, setOpportunities] = useState(() => [
    ...MOCK_OPPORTUNITIES,
    ...tasks.map(adaptTask),
  ]);

  // Accept opportunities pushed from AssistantView via App.jsx
  useEffect(() => {
    if (!pendingOpportunity) return;
    setOpportunities(prev => {
      // Avoid duplicates
      if (prev.some(o => o.id === pendingOpportunity.id)) return prev;
      return [pendingOpportunity, ...prev];
    });
    if (onOpportunityAdded) onOpportunityAdded();
  }, [pendingOpportunity, onOpportunityAdded]);
  const [view,             setView]             = useState('ecosystem');
  const [selectedCard,     setSelectedCard]     = useState(null);
  const [selectedAlliance, setSelectedAlliance] = useState(null);
  const [quickFilter,      setQuickFilter]      = useState(null);
  const [partnerFilter,    setPartnerFilter]    = useState(null);
  const [priorityFilter,   setPriorityFilter]   = useState('all');
  const [searchQuery,      setSearchQuery]      = useState('');
  const [statusFilter,     setStatusFilter]     = useState('all');
  const [showNewCard,      setShowNewCard]      = useState(false);

  // Filtered list (for kanban / compact views)
  const filtered = useMemo(() => {
    return opportunities.filter(opp => {
      if (searchQuery &&
        !opp.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !opp.partner.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (partnerFilter && opp.partner.name !== partnerFilter) return false;
      if (priorityFilter !== 'all' && opp.priority !== priorityFilter) return false;
      if (quickFilter === 'high_value'    && !opp.isHighValue) return false;
      if (quickFilter === 'high_priority' && !['alta', 'urgente'].includes(opp.priority)) return false;
      if (quickFilter === 'from_meeting'  && !opp.fromMeeting) return false;
      return true;
    });
  }, [opportunities, searchQuery, partnerFilter, priorityFilter, quickFilter]);

  // Alliance groups (for ecosystem view)
  const allianceGroups = useMemo(() => {
    const groups = {};
    filtered.forEach(opp => {
      const pname = opp.partner.name;
      if (!groups[pname]) {
        groups[pname] = {
          name: pname, initials: opp.partner.initials,
          colorKey: opp.partner.colorKey, opps: [],
        };
      }
      groups[pname].opps.push(opp);
    });

    return Object.values(groups)
      .filter(g => g.name !== 'Top White') // Top White is our own brand — not a partner
      .map(g => {
        // Enrich with canonical colorKey/logoSrc from PARTNER_INIT_MAP if available
        const canonical = PARTNER_INIT_MAP[g.name];
        if (canonical) { g.colorKey = canonical.colorKey; g.initials = canonical.initials; }
        const totalValue   = g.opps.reduce((s, o) => s + o.estimatedValue, 0);
        const totalRevenue = g.opps.reduce((s, o) => s + o.results.revenue, 0);
        const activeCount  = g.opps.filter(o => o.status === 'en_progreso').length;
        const hasUrgent    = g.opps.some(o => o.priority === 'urgente' && o.status !== 'completado');
        const hasHighValue = g.opps.some(o => o.isHighValue);
        const hasFromMeeting = g.opps.some(o => !!o.fromMeeting);
        const status       = getAllianceStatus(g.opps);
        return { ...g, totalValue, totalRevenue, activeCount, hasUrgent, hasHighValue, hasFromMeeting, status };
      })
      .filter(g => {
        if (statusFilter === 'all')    return true;
        if (statusFilter === 'active') return g.opps.some(o => o.status === 'en_progreso');
        if (statusFilter === 'review') return g.opps.some(o => o.status === 'revision');
        if (statusFilter === 'closed') return g.opps.some(o => o.status === 'completado');
        return true;
      })
      .sort((a, b) => {
        const wa = (a.hasUrgent ? 10 : 0) + (a.hasHighValue ? 5 : 0) + a.activeCount * 2 + a.opps.length;
        const wb = (b.hasUrgent ? 10 : 0) + (b.hasHighValue ? 5 : 0) + b.activeCount * 2 + b.opps.length;
        return wb - wa;
      });
  }, [filtered, statusFilter]);

  const handleDrop = useCallback((id, newStatus) => {
    setOpportunities(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    if (onTaskMove) onTaskMove(id, newStatus);
  }, [onTaskMove]);

  const handleOpen    = useCallback(opp => setSelectedCard({ ...opp, _openTab: 'resumen' }), []);
  const handleAddCard = useCallback(card => setOpportunities(prev => [...prev, card]), []);

  const handleFilterMetric = useCallback(filter => {
    if (filter === 'high_value') setQuickFilter('high_value');
    else if (filter.startsWith('partner:')) {
      const name = filter.replace('partner:', '');
      setPartnerFilter(prev => prev === name ? null : name);
    }
  }, []);

  const handleOpenAlert = useCallback(oppId => {
    const found = opportunities.find(o => o.id === oppId);
    if (found) setSelectedCard({ ...found, _openTab: 'resumen' });
  }, [opportunities]);

  const handleFabAction = (action) => {
    if (action === 'opportunity' || action === 'alliance' || action === 'task') {
      setShowNewCard(true);
    }
  };

  return (
    <div className="flex flex-col gap-3" style={{ height: '100%', overflow: 'hidden', background: t.bg, transition: 'background 0.3s ease' }}>

      {/* ── Row 1: Search + Filter dropdown + View toggle ── */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Search — glass style */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: t.searchIcon }} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar alianzas, oportunidades…"
            className="h-11 w-full rounded-[16px] pl-10 pr-4 text-[13px] outline-none transition"
            style={{
              background: t.searchBg,
              border: `1px solid ${t.searchBorder}`,
              color: t.searchText,
            }}
          />
        </div>
        {/* Filter dropdown — encapsulates quickFilter + statusFilter */}
        <FilterDropdown
          quickFilter={quickFilter}   setQuickFilter={setQuickFilter}
          statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        />
        <ViewToggle view={view} setView={setView} />
      </div>

      {/* ── Row 2: Partner pills (kanban/compact only) ── */}
      {view !== 'ecosystem' && (
        <FilterPills
          partnerFilter={partnerFilter} setPartnerFilter={setPartnerFilter}
          quickFilter={quickFilter}     setQuickFilter={setQuickFilter}
          priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
        />
      )}

      {/* ── Content area ── */}
      <div className="flex min-w-0 flex-1 gap-5 overflow-hidden">

        {/* ECOSYSTEM VIEW */}
        {view === 'ecosystem' && (
          <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
            <AllianceEcosystem allianceGroups={allianceGroups} onOpen={setSelectedAlliance} />
          </div>
        )}

        {/* KANBAN VIEW */}
        {view === 'kanban' && (
          <>
            {/* Mobile tab kanban */}
            <div className="flex flex-1 flex-col overflow-hidden md:hidden">
              <MobileKanban filtered={filtered} onOpen={handleOpen} onAddCard={handleAddCard} />
            </div>
            {/* Desktop multi-col kanban */}
            <div className="hidden flex-1 flex-col gap-4 overflow-hidden md:flex">
              <KanbanBoard filtered={filtered} onDrop={handleDrop} onOpen={handleOpen} onAddCard={handleAddCard} />
            </div>
            {/* Desktop right panel */}
            <div className="hidden md:block">
              <RightPanel opportunities={opportunities} onFilterMetric={handleFilterMetric} onOpenAlert={handleOpenAlert} />
            </div>
          </>
        )}

        {/* COMPACT / LIST VIEW */}
        {view === 'compact' && (
          <>
            <div className="flex flex-1 flex-col overflow-hidden md:hidden">
              <MobileKanban filtered={filtered} onOpen={handleOpen} onAddCard={handleAddCard} />
            </div>
            <div className="hidden flex-1 flex-col gap-4 overflow-hidden md:flex">
              <ListView filtered={filtered} onOpen={handleOpen} />
            </div>
            <div className="hidden md:block">
              <RightPanel opportunities={opportunities} onFilterMetric={handleFilterMetric} onOpenAlert={handleOpenAlert} />
            </div>
          </>
        )}
      </div>

      {/* ── Expandable FAB ── */}
      <ExpandableFAB onAction={handleFabAction} />

      {/* ── Alliance Detail Sheet ── */}
      <AnimatePresence>
        {selectedAlliance && (
          <AllianceDetailSheet
            key={selectedAlliance.name}
            alliance={selectedAlliance}
            onClose={() => setSelectedAlliance(null)}
            onOpenOpp={opp => { setSelectedAlliance(null); handleOpen(opp); }}
          />
        )}
      </AnimatePresence>

      {/* ── New card modal ── */}
      <AnimatePresence>
        {showNewCard && (
          <NewCardModal key="new-card-modal"
            onClose={() => setShowNewCard(false)}
            onCreate={handleAddCard}
          />
        )}
      </AnimatePresence>

      {/* ── Card detail modal ── */}
      <AnimatePresence>
        {selectedCard && (
          <CardDetailModal key={selectedCard.id} opp={selectedCard} onClose={() => setSelectedCard(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default WorkplaceView;
