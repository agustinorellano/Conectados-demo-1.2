import { Component } from 'react';

/**
 * Última red de seguridad: si una pantalla falla al renderizar, mostramos un
 * mensaje claro con una salida en vez de dejar la app en blanco.
 */
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    // Sin servicio de monitoreo todavía: queda en consola para depurar.
    console.error('Error de render:', error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center"
        style={{ background: '#070C18', color: '#fff', fontFamily: "'Inter', system-ui, sans-serif" }}
      >
        <h1 className="text-[22px] font-bold">Algo salió mal</h1>
        <p className="max-w-[320px] text-[15px] leading-relaxed text-white/65">
          No pudimos mostrar esta pantalla. Recargá la página para volver a intentarlo.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-12 rounded-full px-7 text-[15px] font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #6C80FF 0%, #455BE8 100%)' }}
        >
          Recargar
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
