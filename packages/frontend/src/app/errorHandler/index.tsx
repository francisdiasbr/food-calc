import { Component, ErrorInfo, ReactNode } from 'react';
import * as S from './styles';

interface State {
  error: Error | null;
}

/**
 * Error boundary das telas, como o app/errorHandler do siga-front: um erro de renderização
 * (ou um chunk que não carregou) mostra uma mensagem no lugar da tela, sem derrubar o menu.
 * O App monta com `key` = rota, então navegar para outra aba sai do estado de erro.
 */
export class ErrorHandler extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorHandler]', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <S.Box role="alert">
        <S.Title>Algo deu errado nesta tela.</S.Title>
        <S.Detail>{this.state.error.message}</S.Detail>
        <S.ReloadButton onClick={() => window.location.reload()} type="button">Recarregar a página</S.ReloadButton>
      </S.Box>
    );
  }
}
