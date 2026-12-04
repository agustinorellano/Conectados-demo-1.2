/**
 * Íconos propios de Conectados para las acciones de Explorar.
 * Misma firma que lucide-react (size, strokeWidth, className, style, fill)
 * para poder intercambiarlos sin tocar el resto del layout.
 */
function Icon({ size = 24, strokeWidth = 2, className, style, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Pasar: flecha curva que "se va" hacia adelante (distinta de Deshacer, que vuelve). */
export function PassIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 19c0-6.5 3.5-11 10-11h6" />
      <path d="M16 4l4 4-4 4" />
    </Icon>
  );
}

/** Conectar: dos anillos entrelazados (la alianza entre dos comercios). */
export function ConnectIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </Icon>
  );
}

/** Guardar: marcador con una chispa. */
export function SaveIcon({ fill, ...props }) {
  return (
    <Icon {...props}>
      <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" fill={fill} />
      <path d="M12 8v4M10 10h4" stroke={fill && fill !== 'none' ? '#1F1300' : 'currentColor'} />
    </Icon>
  );
}

/** Deshacer: flecha de retorno. */
export function UndoIcon(props) {
  return (
    <Icon {...props}>
      <path d="M9 7L5 11l4 4" />
      <path d="M5 11h9a5 5 0 0 1 0 10h-3" />
    </Icon>
  );
}

/** Ver perfil: frente de comercio. */
export function ShopIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 9l1.5-5h13L20 9" />
      <path d="M4 9a3 3 0 0 0 5 2 3 3 0 0 0 6 0 3 3 0 0 0 5-2" />
      <path d="M5 12v8h14v-8" />
      <path d="M10 20v-4h4v4" />
    </Icon>
  );
}
