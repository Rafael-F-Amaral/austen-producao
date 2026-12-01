import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface UseQrCameraOptions {
  isOverlayMode?: boolean;
  onDecode: (decodedText: string) => void;
}

export function useQrCamera({ isOverlayMode, onDecode }: UseQrCameraOptions) {
  const [readerId] = useState(() => `reader-${Math.random().toString(36).substring(2, 9)}`);
  const [cameraDisponivel, setCameraDisponivel] = useState(false);
  const [permissaoNegada, setPermissaoNegada] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onDecodeRef = useRef(onDecode);
  useEffect(() => {
    onDecodeRef.current = onDecode;
  }, [onDecode]);

  useEffect(() => {
    if (isOverlayMode) return;

    let isMounted = true;
    const scanner = new Html5Qrcode(readerId);
    scannerRef.current = scanner;

    const startCamera = async () => {
      try {
        if (isMounted) setPermissaoNegada(false);
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, aspectRatio: 1.333334 },
          (decodedText) => {
            onDecodeRef.current(decodedText);
          },
          () => {}
        );
        if (isMounted) setCameraDisponivel(true);
      } catch (err) {
        const errName = (err as { name?: string })?.name;
        console.warn('Erro ao iniciar a câmera traseira:', err);
        if (errName === 'NotAllowedError') {
          if (isMounted) {
            setPermissaoNegada(true);
            setCameraDisponivel(false);
          }
          return;
        }

        try {
          await scanner.start(
            {},
            { fps: 10, aspectRatio: 1.333334 },
            (decodedText) => {
              onDecodeRef.current(decodedText);
            },
            () => {}
          );
          if (isMounted) setCameraDisponivel(true);
        } catch (fallbackErr) {
          const fallbackName = (fallbackErr as { name?: string })?.name;
          console.error('Erro total ao acessar câmera:', fallbackErr);
          if (isMounted) {
            if (fallbackName === 'NotAllowedError') {
              setPermissaoNegada(true);
            }
            setCameraDisponivel(false);
          }
        }
      }
    };

    void startCamera();

    return () => {
      isMounted = false;
      const currentScanner = scannerRef.current;
      scannerRef.current = null;
      if (currentScanner) {
        try {
          const state = currentScanner.getState();
          if (state === 2 || state === 3) {
            currentScanner.stop().catch((err) => console.warn('Erro ao parar no unmount:', err));
          }
        } catch (err) {
          console.warn('Erro ao checar estado da câmera no unmount:', err);
        }
      }
    };
  }, [isOverlayMode, readerId]);

  const pauseCamera = useCallback(() => {
    try {
      if (scannerRef.current && scannerRef.current.getState() === 2) {
        scannerRef.current.pause(true);
      }
    } catch (err) {
      console.warn('Erro ao pausar câmera:', err);
    }
  }, []);

  const resumeCamera = useCallback(() => {
    try {
      const current = scannerRef.current;
      if (!current) return;
      const state = current.getState();
      if (state === 3 || state === 2) {
        current.resume();
      }
    } catch (err) {
      console.warn('Erro ao retomar câmera:', err);
    }
  }, []);

  const requestManualCameraPermission = useCallback(async () => {
    try {
      setPermissaoNegada(false);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      stream.getTracks().forEach((track) => track.stop());
      if (scannerRef.current) {
        await scannerRef.current.start(
          { facingMode: 'environment' },
          { fps: 12, aspectRatio: 1.333334 },
          (decodedText) => onDecodeRef.current(decodedText),
          () => {}
        );
        setCameraDisponivel(true);
      }
    } catch (err) {
      console.error('Erro ao solicitar permissão de câmera:', err);
      setPermissaoNegada(true);
    }
  }, []);

  return {
    readerId,
    cameraDisponivel,
    permissaoNegada,
    pauseCamera,
    resumeCamera,
    requestManualCameraPermission,
  };
}
