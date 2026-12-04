import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/shared/ErrorBoundary';
import './index.css';

// Cada ruta se descarga solo cuando se visita: la landing ya no arrastra la app completa.
const App = lazy(() => import('./App'));
const WebApp = lazy(() => import('./web/WebApp'));
const LandingPage = lazy(() => import('./landing/LandingPage'));

function RouteFallback() {
  return (
    <div role="status" aria-label="Cargando" className="flex min-h-screen items-center justify-center" style={{ background: '#070C18' }}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-white/70" />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      {/* "user": respeta la preferencia del sistema de reducir movimiento */}
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/app" element={<App />} />
                <Route path="/web/*" element={<WebApp />} />
                <Route path="/*" element={<LandingPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  </React.StrictMode>
);
