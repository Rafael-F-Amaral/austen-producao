import React from 'react';
import { Camera, Loader2 } from 'lucide-react';

interface ScannerViewportProps {
  isOverlayMode?: boolean;
  readerId: string;
  cameraDisponivel: boolean;
  permissaoNegada: boolean;
  isScanning: boolean;
  manualCodeInput: string;
  isSearchingSessao: boolean;
  onManualCodeChange: (val: string) => void;
  onManualSubmit: (e: React.FormEvent) => void;
  onRequestCameraPermission: () => Promise<void>;
}

export function ScannerViewport({
  isOverlayMode,
  readerId,
  cameraDisponivel,
  permissaoNegada,
  isScanning,
  manualCodeInput,
  isSearchingSessao,
  onManualCodeChange,
  onManualSubmit,
  onRequestCameraPermission,
}: ScannerViewportProps) {
  return (
    <div
      className={`flex-1 p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8 overflow-y-auto relative z-10 ${
        isOverlayMode ? 'hidden' : ''
      }`}
      id="terminal-mobile-view"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-6xl mx-auto w-full">
        <div>
          <h2 className="font-mono text-xl font-extrabold uppercase tracking-[0.16em] text-white flex items-center gap-2">
            TERMINAL DE PRODUÇÃO
          </h2>
        </div>
      </div>

      <div className="max-w-xl mx-auto w-full flex flex-col gap-6">
        <div className="bg-[#0A0D15] border border-white/[0.08] rounded-2xl p-5 md:p-6 relative overflow-hidden shadow-2xl">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-end">
              <span className="text-[9px] font-mono font-bold text-[#22D3EE] bg-[#22D3EE]/10 border border-[#22D3EE]/30 px-2 py-0.5 rounded">
                LEITOR ATIVO
              </span>
            </div>

            <div className="relative w-full aspect-[4/3] bg-black/90 rounded-xl overflow-hidden border border-white/[0.08] shadow-inner flex items-center justify-center @container">
              <div
                id={readerId}
                className="w-full h-full rounded-xl overflow-hidden [&>video]:object-cover [&_#qr-shaded-region]:hidden"
              />

              {!cameraDisponivel && (
                <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#070A0F]/95 backdrop-blur-sm z-20">
                  <div className="w-12 h-12 rounded-xl bg-black/50 border border-white/[0.08] flex items-center justify-center text-zinc-300 mb-2">
                    <Camera
                      size={26}
                      className={
                        permissaoNegada ? 'text-rose-400' : 'text-[#22D3EE] animate-pulse'
                      }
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
                  <p
                    className={`text-[10px] max-w-xs mt-1 font-sans ${
                      permissaoNegada ? 'text-rose-300' : 'text-zinc-400'
                    }`}
                  >
                    {permissaoNegada
                      ? 'Permita o acesso à câmera para leitura automática dos QR Codes.'
                      : 'Toque no botão abaixo para ativar a câmera e autorizar o scanner.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => void onRequestCameraPermission()}
                    className="mt-3 px-4 py-2 bg-[#22D3EE] hover:bg-[#0891B2] text-black text-[10px] font-mono font-extrabold uppercase rounded-lg border border-[#22D3EE]/40 shadow-lg cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
                  >
                    <Camera size={13} />
                    <span>ATIVAR SENSOR DE VÍDEO</span>
                  </button>
                </div>
              )}

              <div className="absolute inset-5 pointer-events-none z-10 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="w-5 h-5 border-t-2 border-l-2 border-[#22D3EE] rounded-tl-sm" />
                  <span className="w-5 h-5 border-t-2 border-r-2 border-[#22D3EE] rounded-tr-sm" />
                </div>
                {cameraDisponivel && (
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent shadow-[0_0_10px_#22D3EE] animate-pulse" />
                )}
                <div className="flex justify-between items-end">
                  <span className="w-5 h-5 border-b-2 border-l-2 border-[#22D3EE] rounded-bl-sm" />
                  <span className="w-5 h-5 border-b-2 border-r-2 border-[#22D3EE] rounded-br-sm" />
                </div>
              </div>

              {isScanning && cameraDisponivel && (
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-white/[0.08] px-2.5 py-1 rounded flex items-center gap-1.5 z-10 pointer-events-none">
                  <span className="text-[9px] font-mono text-[#22D3EE] font-extrabold uppercase tracking-widest">
                    Varredura Ativa...
                  </span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/[0.08] mt-1 space-y-2">
              <form onSubmit={onManualSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Número da máquina (01 a 10) ou código (ex: M01)"
                  value={manualCodeInput}
                  onChange={(e) => onManualCodeChange(e.target.value)}
                  className="flex-1 bg-black/60 border border-white/[0.1] hover:border-white/20 focus:border-[#22D3EE] rounded-lg px-3 py-2 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={isSearchingSessao}
                  className="px-5 py-2 bg-[#22D3EE] hover:bg-[#0891B2] text-black rounded-lg text-xs font-mono font-extrabold uppercase cursor-pointer transition-all active:scale-95 flex items-center justify-center min-w-[90px] shadow-sm"
                >
                  {isSearchingSessao ? (
                    <Loader2 className="animate-spin text-black" size={13} />
                  ) : (
                    'PROCESSAR'
                  )}
                </button>
              </form>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-zinc-400 pt-0.5">
                <span>Digite um número de <strong className="text-zinc-200">1 a 10</strong> para abrir o modal da máquina:</span>
                {[
                  { code: '01', label: '01 (Aberta)' },
                  { code: '02', label: '02 (Aberta)' },
                  { code: '09', label: '09 (Livre)' },
                  { code: '10', label: '10 (Livre)' },
                ].map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => onManualCodeChange(preset.code)}
                    className="px-2 py-0.5 rounded bg-white/[0.05] hover:bg-[#22D3EE]/15 border border-white/[0.08] hover:border-[#22D3EE]/40 text-zinc-300 hover:text-[#22D3EE] transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
