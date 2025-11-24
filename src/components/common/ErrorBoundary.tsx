import React from 'react';

type ErrorBoundaryProps = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: unknown) {
    // Podemos futuramente enviar para um serviço de logging
    // console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="w-full border-b bg-muted">
          <div className="container mx-auto px-4 py-3 text-sm text-muted-foreground">
            Ocorreu um erro ao carregar o cabeçalho.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

