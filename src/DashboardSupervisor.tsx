import { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Apontamentos from './components/Apontamentos';
import HistoricoApontamentos from './components/HistoricoApontamentosModal';
import QuickQRScannerModal from './components/QuickQRScannerModal';
import ScannerCaixas from './components/ScannerCaixas';
import StatusMaquinas from './components/StatusMaquinas';
import { RealtimeProvider } from './lib/realtimeContext';

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
  mode: string;
}

// eslint-disable-next-line react-refresh/only-export-components
export const menuItems = [
  { id: 'apontamentos', label: 'Apontamentos', path: '/apontamentos' },
  { id: 'status-maquinas', label: 'Status', path: '/status-maquinas' },
  { id: 'scanner-caixas', label: 'QR Code', path: '/scanner-caixas' },
  { id: 'historico-apontamentos', label: 'Histórico', path: '/historico' },
] as const;

export default function Dashboard({ userEmail, onLogout, addToast }: DashboardProps) {
  const [activePath, setActivePath] = useState<string>('/apontamentos');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isQuickQRModalOpen, setIsQuickQRModalOpen] = useState(false);
  const [pendingScanCode, setPendingScanCode] = useState('');
  const [isScannerOverlayOpen, setIsScannerOverlayOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleNavigate = useCallback((path: string) => {
    setActivePath(path);
  }, []);

  const handleQuickScan = useCallback((code: string) => {
    setIsQuickQRModalOpen(false);
    setPendingScanCode(code);
    setIsScannerOverlayOpen(true);
  }, []);

  const handleClearPendingScanCode = useCallback(() => {
    setPendingScanCode('');
  }, []);

  const handleCloseOverlay = useCallback(() => {
    setIsScannerOverlayOpen(false);
    setPendingScanCode('');
  }, []);

  const handleCloseQuickQR = useCallback(() => {
    setIsQuickQRModalOpen(false);
  }, []);

  const renderContent = () => {
    switch (activePath) {
      case '/status-maquinas':
        return <StatusMaquinas />;
      case '/apontamentos':
        return <Apontamentos />;
      case '/scanner-caixas':
        return (
          <ScannerCaixas
            pendingScanCode={pendingScanCode}
            onClearPendingScanCode={handleClearPendingScanCode}
          />
        );
      case '/historico':
        return <HistoricoApontamentos />;
      default:
        return <Apontamentos />;
    }
  };

  return (
    <RealtimeProvider addToast={addToast}>
      <div className="w-full min-h-screen flex flex-col relative z-10 bg-[#06080D] text-zinc-100 font-sans selection:bg-[#22D3EE]/20">
        {/* SCANNER OVERLAY: ABRE DIRETAMENTE NA FRENTE DA TELA */}
        {activePath !== '/scanner-caixas' && isScannerOverlayOpen && (
          <ScannerCaixas
            pendingScanCode={pendingScanCode}
            onClearPendingScanCode={handleClearPendingScanCode}
            isOverlayMode={true}
            onCloseOverlay={handleCloseOverlay}
          />
        )}

        {/* BARRA SUPERIOR DE NAVEGAÇÃO */}
        <header
          id="dashboard-header-bar"
          className="sticky top-0 z-40 bg-[#0A0D14]/95 backdrop-blur-xl border-b border-white/[0.08] px-3 sm:px-6 h-15 flex items-center justify-between shrink-0 shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
        >
          <div className="flex items-center gap-3 select-none">
            <div className="flex flex-col items-start leading-none py-1">
              <img
                src="/austen_logo_white.png"
                alt="Austen"
                className="h-6 w-auto object-contain"
              />
              <span className="text-[9px] font-bold text-[#22D3EE] tracking-[0.25em] uppercase font-sans mt-0.5 pl-0.5">
                Produção
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1.5 p-1 bg-black/50 border border-white/[0.08] rounded-xl shadow-inner">
            {menuItems.map((item) => {
              const isActive = activePath === item.path;
              return (
                <button
                  key={item.id}
                  id={`top-tab-${item.id}`}
                  onClick={() => handleNavigate(item.path)}
                  className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer select-none ${
                    isActive
                      ? 'bg-[#22D3EE] text-black shadow-[0_0_15px_rgba(34,211,238,0.35)]'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="relative flex items-center gap-2" ref={menuRef}>
            <button
              id="hamburger-nav-toggle"
              className="p-2.5 rounded-lg bg-black/60 border border-white/[0.08] hover:border-white/20 text-zinc-300 hover:text-white transition-all cursor-pointer flex items-center justify-center shadow-sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title="Menu do Terminal"
              aria-label="Abrir menu de opções e sessão"
            >
              {isMenuOpen ? <X className="w-4 h-4 text-white" /> : <Menu className="w-4 h-4 text-zinc-300" />}
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-13 w-72 bg-[#0B0E17]/98 backdrop-blur-2xl border border-white/[0.12] rounded-2xl shadow-2xl p-3.5 z-50 flex flex-col gap-3 font-sans"
                >
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.06] flex flex-col">
                    <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
                      Operador Conectado
                    </span>
                    <p className="text-xs font-bold text-white truncate font-mono mt-0.5" title={userEmail}>
                      {userEmail || 'patricia.turno1@austen.demo'}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 md:hidden border-t border-b border-white/[0.06] py-2">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest px-2 mb-1">
                      Módulos do Sistema
                    </span>
                    {menuItems.map((item) => {
                      const isActive = activePath === item.path;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            handleNavigate(item.path);
                            setIsMenuOpen(false);
                          }}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#22D3EE]/15 text-[#22D3EE] font-bold border border-[#22D3EE]/30'
                              : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="uppercase tracking-wider">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-red-500/20 to-red-600/20 hover:from-red-500/30 hover:to-red-600/30 border border-red-500/40 text-red-300 hover:text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 uppercase tracking-wider"
                    title="Encerrar Sessão Ativa"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-400" />
                    <span>Desconectar Terminal</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* VIEWPORT PRINCIPAL */}
        <main className="flex-1 flex flex-col min-h-0 relative z-10 w-full overflow-y-auto" id="dashboard-viewport">
          <div className="flex-1 flex flex-col min-h-0">
            {renderContent()}
          </div>

          <footer className="h-10 border-t border-white/[0.06] bg-[#07090E]/90 backdrop-blur-md text-[10px] font-mono flex items-center justify-between px-4 sm:px-6 text-zinc-500 shrink-0">
            <span>AUSTEN Industrial OS © 2026</span>
            <span className="text-right text-[#22D3EE] font-semibold">SISTEMA OPERACIONAL VER. 1.0.0</span>
          </footer>
        </main>
      </div>

      <QuickQRScannerModal
        isOpen={isQuickQRModalOpen}
        onClose={handleCloseQuickQR}
        onScan={handleQuickScan}
      />
    </RealtimeProvider>
  );
}
