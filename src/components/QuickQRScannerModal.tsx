import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ArrowRight, Camera, Clipboard, X } from 'lucide-react';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

interface QuickQRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
}

export default function QuickQRScannerModal({
  isOpen,
  onClose,
  onScan,
}: QuickQRScannerModalProps) {
  const [readerId] = useState(
    () => `quick-reader-${Math.random().toString(36).substring(2, 9)}`
  );
  const [cameraDisponivel, setCameraDisponivel] = useState(false);
  const [permissaoNegada, setPermissaoNegada] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannedRef = useRef(false);
  const onScanRef = useRef(onScan);
  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    scannedRef.current = false;

    const timer = setTimeout(() => {
      if (!isMounted) return;
      const element = document.getElementById(readerId);
      if (!element) return;

      try {
        const scanner = new Html5Qrcode(readerId);
        scannerRef.current = scanner;

        const handleSuccess = (decodedText: string) => {
          if (!scannedRef.current) {
            scannedRef.current = true;
            onScanRef.current(decodedText);
          }
        };

        scanner
          .start(
            { facingMode: 'environment' },
            { fps: 12, aspectRatio: 1.333334 },
            handleSuccess,
            () => {}
          )
          .then(() => {
            if (isMounted) setCameraDisponivel(true);
          })
          .catch((err: { name?: string }) => {
            console.warn('Erro câmera traseira:', err);
            if (err?.name === 'NotAllowedError') {
              if (isMounted) setPermissaoNegada(true);
              return;
            }
            scanner
              .start({}, { fps: 12, aspectRatio: 1.333334 }, handleSuccess, () => {})
              .then(() => {
                if (isMounted) setCameraDisponivel(true);
              })
              .catch((fallbackErr: { name?: string }) => {
                console.error('Erro total câmera:', fallbackErr);
                if (isMounted) {
                  if (fallbackErr?.name === 'NotAllowedError') setPermissaoNegada(true);
                  setCameraDisponivel(false);
                }
              });
          });
      } catch (err) {
        console.error('Erro ao instanciar leitor QR:', err);
      }
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      const scanner = scannerRef.current;
      scannerRef.current = null;
      if (scanner) {
        try {
          const state = scanner.getState();
          if (state === 2 || state === 3) {
            scanner.stop().catch((err) => console.warn('Erro ao parar QuickQR:', err));
          }
        } catch (err) {
          console.warn('Erro ao consultar estado QuickQR:', err);
        }
      }
    };
  }, [isOpen, readerId]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    onScanRef.current(manualInput.trim());
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setManualInput(text.trim());
      }
    } catch (err) {
      console.error('Erro ao colar:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none">
      <div className="w-full max-w-sm bg-[#090C14] border border-white/[0.12] rounded-2xl p-4 sm:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.9)] flex flex-col gap-3.5 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#22D3EE]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div>
            <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.16em] text-white">
              LEITOR DE QR CODE
            </h3>
            <p className="text-[9px] font-mono text-zinc-400 tracking-wider mt-0.5">
              APROXIME A CÂMERA DO QR CODE DA MÁQUINA
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition-colors cursor-pointer"
            title="Fechar Terminal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-full aspect-[4/3] bg-black/90 rounded-xl overflow-hidden border border-white/[0.08] shadow-inner flex items-center justify-center @container">
          <div
            id={readerId}
            className="w-full h-full rounded-xl overflow-hidden [&>video]:object-cover [&_#qr-shaded-region]:hidden"
          />

          <div className="absolute inset-4 pointer-events-none z-10 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="w-4 h-4 border-t-2 border-l-2 border-[#22D3EE] rounded-tl-sm" />
              <span className="w-4 h-4 border-t-2 border-r-2 border-[#22D3EE] rounded-tr-sm" />
            </div>

            {cameraDisponivel && (
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent shadow-[0_0_10px_#22D3EE] animate-pulse" />
            )}

            <div className="flex justify-between items-end">
              <span className="w-4 h-4 border-b-2 border-l-2 border-[#22D3EE] rounded-bl-sm" />
              <span className="w-4 h-4 border-b-2 border-r-2 border-[#22D3EE] rounded-br-sm" />
            </div>
          </div>

          {cameraDisponivel && (
            <div className="absolute top-2 left-2 z-20 pointer-events-none flex items-center gap-1.5 bg-black/70 backdrop-blur-md border border-white/[0.08] px-2 py-0.5 rounded text-[9px] font-mono text-zinc-300">
              <span className="font-bold tracking-wider text-[#22D3EE]">SENSOR ATIVO</span>
            </div>
          )}

          {!cameraDisponivel && (
            <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#070A0F]/95 backdrop-blur-sm z-20">
              <div className="w-12 h-12 rounded-xl bg-black/50 border border-white/[0.08] flex items-center justify-center text-zinc-300 mb-2">
                <Camera
                  size={24}
                  className={permissaoNegada ? 'text-rose-400' : 'text-[#22D3EE] animate-pulse'}
                />
              </div>
              <span
                className={`text-[10px] font-mono uppercase tracking-wider font-extrabold ${
                  permissaoNegada ? 'text-rose-400' : 'text-zinc-200'
                }`}
              >
                {permissaoNegada
                  ? 'PERMISSÃO DE CÂMERA NECESSÁRIA'
                  : 'INICIALIZANDO SENSOR ÓPTICO...'}
              </span>
              <p className="text-[10px] text-zinc-400 mt-1 max-w-xs font-sans leading-relaxed">
                {permissaoNegada
                  ? 'Autorize o acesso à câmera para leitura automática.'
                  : 'Toque no botão abaixo se o dispositivo solicitar confirmação manual.'}
              </p>
              <button
                type="button"
                onClick={async () => {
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
                        (decodedText) => {
                          if (!scannedRef.current) {
                            scannedRef.current = true;
                            onScanRef.current(decodedText);
                          }
                        },
                        () => {}
                      );
                      setCameraDisponivel(true);
                    }
                  } catch (err) {
                    console.error('Erro ao pedir permissão manualmente:', err);
                    setPermissaoNegada(true);
                  }
                }}
                className="mt-3 px-3.5 py-1.5 bg-[#22D3EE] hover:bg-[#0891B2] text-black text-[10px] font-mono font-extrabold uppercase rounded-lg border border-[#22D3EE]/40 shadow-lg cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Camera size={12} />
                <span>ATIVAR SENSOR DE VÍDEO</span>
              </button>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-white/[0.08]">
          <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Código curto ou Máquina (Ex: 11)"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="w-full bg-black/60 border border-white/[0.1] hover:border-white/20 focus:border-[#22D3EE] rounded-lg px-3 py-2 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={handlePaste}
                title="Colar da área de transferência"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 rounded transition-colors"
              >
                <Clipboard className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="submit"
              className="px-3.5 py-2 bg-[#22D3EE] hover:bg-[#0891B2] text-black rounded-lg text-xs font-mono font-extrabold uppercase cursor-pointer transition-all active:scale-95 flex items-center gap-1 shadow-sm shrink-0"
            >
              <span>OK</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
