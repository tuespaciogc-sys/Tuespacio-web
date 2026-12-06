import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocurrió un error inesperado en la aplicación.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary capturó un error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F6F5] text-[#0B0B0D] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-black/10 rounded-2xl p-8">
            <h1 className="font-display text-xl font-bold tracking-tight mb-3">
              No pudimos completar esta operación
            </h1>
            <p className="text-sm text-neutral-600 leading-relaxed mb-6">
              Se presentó un problema técnico al sincronizar los datos. Puedes recargar la vista para
              continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B0B0D] rounded-full hover:bg-[#E11D2E] transition-colors"
            >
              Recargar sitio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
