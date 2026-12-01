import { useEffect, useRef } from 'react';

/**
 * Hook para interceptar o botão nativo de voltar do Android no navegador.
 * Quando o modal abre, adiciona uma entrada invisível no histórico.
 * Quando o usuário aperta a seta de voltar do celular, ele fecha o modal em vez de sair do site.
 */
export function useBackButton(isOpen: boolean, onClose: () => void, name = 'modal') {
  const isPushedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    window.history.pushState({ modalOpen: name }, '');
    isPushedRef.current = true;

    const handlePopState = () => {
      // O usuário pressionou o botão 'Voltar' do Android
      isPushedRef.current = false;
      onCloseRef.current();
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      // Se fechou pelo botão 'X' na tela, desfaz a entrada do histórico para não deixar lixo
      if (isPushedRef.current) {
        isPushedRef.current = false;
        window.history.back();
      }
    };
  }, [isOpen, name]);
}