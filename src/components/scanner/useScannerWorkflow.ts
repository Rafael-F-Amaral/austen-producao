import React, { useCallback, useEffect, useRef, useState } from 'react';
import { calcularHoraExtraAutomatica } from '../../domain/horaExtra';
import { calcularParadaRefeicao, detectarPausasJaConcedidas } from '../../domain/paradaRefeicao';
import {
  gerarCodigoManualCurto,
  getSafeErrorMessage,
  sanitizeInput,
  validarFormularioCenarioA,
  validarFormularioCenarioB,
  validarHorarioTerminoCenarioB,
} from '../../domain/scannerValidation';
import {
  formatToTimeString,
  parseToDate,
  timeToMinutes,
} from '../../domain/tempoProducao';
import { playBeep } from '../../lib/audio';
import {
  getApontadoraPrimeiroNome,
  getLocalSessionUser,
  getSafeUserId,
} from '../../lib/auth';
import {
  getLocalTodayIso,
  getSessaoLocalDateIso,
  isSessaoDeHoje,
} from '../../lib/dateUtils';
import { removerAcentos } from '../../lib/stringUtils';
import { supabase } from '../../lib/supabase';
import { useBodyScrollLock } from '../../lib/useBodyScrollLock';
import {
  buscarApontamentosPorCodigoCurto,
  buscarPausasRegistradasHojeOperadora,
  inserirApontamento,
  listarApontamentosPorData,
  obterUltimoHorarioApontamentoMaquina,
} from '../../services/apontamentosService';
import {
  fetchCronogramaPausas,
  fetchMaquinasBase,
  fetchOperacoesCanonicasAtivas,
  fetchTipoMaquinaPorNumero,
  registrarChamadoManutencao,
} from '../../services/catalogosService';
import {
  buscarSessaoAtivaPorOperadora,
  buscarSessoesPorCodigoCurto,
  buscarSessoesPorMaquina,
  criarSessaoTrabalho,
  encerrarSessaoPorMaquina,
  inserirSessoesEmLote,
} from '../../services/sessoesService';
import type {
  ApontamentoProducaoRow,
  CronogramaPausaRow,
  SessaoTrabalhoRow,
} from '../../types/database';
import type {
  AlertType,
  CenarioAWindow,
  CenarioBWindow,
  ConfirmDialogAction,
  CustomAlertState,
  LadoProducao,
  PausasConcedidasHoje,
} from '../../types/scanner';
import { useContagemRecente } from './useContagemRecente';
import { useQrCamera } from './useQrCamera';
import { useScannerCatalogs } from './useScannerCatalogs';
import { useSegundoProcesso } from './useSegundoProcesso';

interface UseScannerWorkflowOptions {
  pendingScanCode?: string;
  onClearPendingScanCode?: () => void;
  isOverlayMode?: boolean;
  onCloseOverlay?: () => void;
}

export function useScannerWorkflow({
  pendingScanCode,
  onClearPendingScanCode,
  isOverlayMode,
  onCloseOverlay,
}: UseScannerWorkflowOptions) {
  const [todosRegistrosGravados, setTodosRegistrosGravados] = useState<ApontamentoProducaoRow[]>(
    []
  );
  const [customAlert, setCustomAlert] = useState<CustomAlertState | null>(null);
  const [offlineSessoes, setOfflineSessoes] = useState<SessaoTrabalhoRow[]>([]);

  const showAlert = useCallback((type: AlertType, message: string, title?: string) => {
    setCustomAlert({ show: true, type, message, title });
  }, []);

  const [isScanning, setIsScanning] = useState(true);
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [isSearchingSessao, setIsSearchingSessao] = useState(false);
  const isProcessingScan = useRef(false);

  const [activeSession, setActiveSession] = useState<SessaoTrabalhoRow | null>(null);
  const [showScenarioA, setShowScenarioA] = useState(false);

  // Cenário A states
  const [formMaquina, setFormMaquina] = useState('');
  const [formCodigoCurto, setFormCodigoCurto] = useState('');
  const [formOperadora, setFormOperadora] = useState('');
  const [formOperacao, setFormOperacao] = useState('');
  const [formLote, setFormLote] = useState('');
  const [formLado, setFormLado] = useState<LadoProducao>('');
  const [formTipoMaquina, setFormTipoMaquina] = useState('');
  const [formHoraExtra, setFormHoraExtra] = useState<boolean>(false);
  const [formMateriaPrima, setFormMateriaPrima] = useState<number | ''>(0);
  const [formHoraInicio, setFormHoraInicio] = useState<string>('07:00');
  const [formObservacao, setFormObservacao] = useState('');
  const [operadoraSearchQuery, setOperadoraSearchQuery] = useState('');
  const [operacaoSearchQuery, setOperacaoSearchQuery] = useState('');
  const [folderPath, setFolderPath] = useState<string[]>([]);
  const [activeWindowA, setActiveWindowA] = useState<CenarioAWindow>('operadora');

  // Cenário B states
  const [cenarioBLado, setCenarioBLado] = useState<LadoProducao>('');
  const [cenarioBLote, setCenarioBLote] = useState<string>('');
  const [cenarioBHorarioTermino, setCenarioBHorarioTermino] = useState<string>('');
  const [cenarioBObservacao, setCenarioBObservacao] = useState('');
  const [showObservacaoInput, setShowObservacaoInput] = useState(false);
  const [showManutencaoForm, setShowManutencaoForm] = useState(false);
  const [manutencaoDesc, setManutencaoDesc] = useState('');
  const [showQualidadeForm, setShowQualidadeForm] = useState(false);
  const [qualidadeRefugo, setQualidadeRefugo] = useState<number>(0);

  const [prodConforme, setProdConforme] = useState<number | ''>('');
  const [refugo, setRefugo] = useState<number | ''>('');
  const [retrabalhoProprio, setRetrabalhoProprio] = useState<number | ''>('');
  const [retrabalhoTerceiro, setRetrabalhoTerceiro] = useState<number | ''>('');
  const [activeWindow, setActiveWindow] = useState<CenarioBWindow>('conforme');

  const [isSaving, setIsSaving] = useState(false);
  const [showBConfirmationModal, setShowBConfirmationModal] = useState(false);
  const [confirmDialogAction, setConfirmDialogAction] = useState<ConfirmDialogAction | null>(null);

  const { registrarFimDeContagem, verificarContagemRecente } = useContagemRecente();

  const isAnyModalOpen =
    showScenarioA || Boolean(activeSession) || showManutencaoForm || Boolean(customAlert);
  useBodyScrollLock(isAnyModalOpen);

  const cameraRefPlaceholder = useRef<{ resumeCamera: () => void; pauseCamera: () => void }>({
    resumeCamera: () => {},
    pauseCamera: () => {},
  });

  const retomarScannerRef = useRef<(fecharOverlay?: boolean) => void>(() => {});

  const segundoProcesso = useSegundoProcesso({
    activeSession,
    setActiveSession,
    cenarioBLote,
    cenarioBLado,
    cenarioBObservacao,
    prodConforme,
    retrabalhoProprio,
    retrabalhoTerceiro,
    qualidadeRefugo,
    setProdConforme,
    showAlert,
    setConfirmDialogAction,
    retomarScanner: (fecharOverlay?: boolean) => retomarScannerRef.current(fecharOverlay),
  });

  const catalogs = useScannerCatalogs(
    operacaoSearchQuery,
    segundoProcesso.segundoProcSearchOperacao,
    activeSession?.tipo_maquina
  );
  const { carregarOperadoras } = catalogs;

  const [prevActiveSession, setPrevActiveSession] = useState<SessaoTrabalhoRow | null>(null);
  if (prevActiveSession !== activeSession) {
    setPrevActiveSession(activeSession);
    if (activeSession) {
      setCenarioBLado((activeSession.lado as LadoProducao) || 'Único');
      setCenarioBLote(activeSession.lote || '');
      setCenarioBObservacao('');
      setShowObservacaoInput(false);
      setProdConforme('');
      setRefugo('');
      setRetrabalhoProprio('');
      setRetrabalhoTerceiro('');
    }
  }

  const [prevShowScenarioA, setPrevShowScenarioA] = useState(false);
  if (prevShowScenarioA !== showScenarioA) {
    setPrevShowScenarioA(showScenarioA);
    if (showScenarioA) {
      setFormObservacao('');
      setActiveWindowA('operadora');
    }
  }

  const retomarScanner = useCallback(
    (fecharOverlay = true) => {
      setActiveSession(null);
      setShowScenarioA(false);
      setShowQualidadeForm(false);
      setShowManutencaoForm(false);
      setManutencaoDesc('');
      setProdConforme('');
      setRefugo('');
      setRetrabalhoProprio('');
      setRetrabalhoTerceiro('');
      setCenarioBObservacao('');
      setCenarioBLado('');
      setCenarioBLote('');
      setFormLado('');
      setActiveWindow('conforme');
      setActiveWindowA('operadora');
      setFormOperadora('');
      setOperadoraSearchQuery('');
      setOperacaoSearchQuery('');
      setFolderPath([]);
      segundoProcesso.resetSegundoProcessoUi();
      setIsScanning(true);
      isProcessingScan.current = false;
      cameraRefPlaceholder.current.resumeCamera();
      if (fecharOverlay && isOverlayMode && onCloseOverlay) {
        onCloseOverlay();
      }
    },
    [isOverlayMode, onCloseOverlay, segundoProcesso]
  );

  useEffect(() => {
    retomarScannerRef.current = retomarScanner;
  }, [retomarScanner]);

  const carregarBaseDeDados = useCallback(async () => {
    try {
      const hojeIso = getLocalTodayIso();
      setOfflineSessoes((prev) => prev.filter((s) => isSessaoDeHoje(s)));
      const data = await listarApontamentosPorData(hojeIso, 200);
      const sorted = [...data].sort((a, b) => {
        const dateA = parseToDate(a.horario_termino || a.created_at);
        const dateB = parseToDate(b.horario_termino || b.created_at);
        return dateB.getTime() - dateA.getTime();
      });
      setTodosRegistrosGravados(sorted);
    } catch (err) {
      console.error('[Terminal Supabase] Erro ao carregar dados do Supabase:', err);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => carregarBaseDeDados());
  }, [carregarBaseDeDados]);

  useEffect(() => {
    if (showScenarioA) {
      void Promise.resolve().then(() => carregarOperadoras());
    }
  }, [showScenarioA, carregarOperadoras]);

  useEffect(() => {
    if (activeSession) {
      void Promise.resolve().then(() => {
        const agora = new Date();
        setCenarioBHorarioTermino(agora.toTimeString().split(' ')[0].substring(0, 5));
      });
    }
  }, [activeSession]);

  const abrirSessaoContagem = useCallback(
    async (sessao: SessaoTrabalhoRow) => {
      setActiveSession(sessao);
      setCenarioBLado('');
      setCenarioBLote('');
      setProdConforme('');
      setRetrabalhoProprio(0);
      setRetrabalhoTerceiro(0);
      setQualidadeRefugo(0);
      setShowQualidadeForm(false);
      await segundoProcesso.checarSegundoProcessoAtivo(sessao.num_maquina, sessao);
    },
    [segundoProcesso]
  );

  const abrirNovoProcessoCenarioA = useCallback(
    async (codigo: string, tipoMaquinaPadrao: string = '') => {
      let tipoMaquinaEncontrado = tipoMaquinaPadrao;
      try {
        const found = await fetchTipoMaquinaPorNumero(codigo);
        if (found) tipoMaquinaEncontrado = found;
      } catch (err) {
        console.log('[Terminal Supabase] Erro ao buscar máquina:', err);
      }

      setFormMaquina(codigo);
      setFormCodigoCurto(gerarCodigoManualCurto());
      setFormOperadora('');
      setOperadoraSearchQuery('');
      setFormOperacao('');
      setOperacaoSearchQuery('');
      setFormLote('');
      setFormLado('');
      setFormTipoMaquina(tipoMaquinaEncontrado);
      setFormHoraExtra(false);
      setFormMateriaPrima(0);
      setFormHoraInicio('07:00');
      setShowScenarioA(true);
    },
    []
  );

  const handleY7Command = useCallback(async () => {
    try {
      await supabase.from('sessoes_trabalho').delete().eq('lote', 'L-TESTE-Y6');
      await supabase.from('apontamentos_producao').delete().eq('lote', 'L-TESTE-Y6');
      showAlert('success', 'SUCESSO: Simulação Y6 limpa do banco de dados com sucesso!');
    } catch (e) {
      showAlert('error', `Erro ao limpar Y7: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      cameraRefPlaceholder.current.resumeCamera();
      setIsScanning(true);
      isProcessingScan.current = false;
      setIsSearchingSessao(false);
      setManualCodeInput('');
    }
  }, [showAlert]);

  const handleY6Command = useCallback(async () => {
    try {
      const { data: sessoesTestes, error: errSessoes } = await supabase
        .from('sessoes_trabalho')
        .select('*')
        .eq('lote', 'L-TESTE-Y6');
      if (errSessoes) throw errSessoes;

      const userObj = getLocalSessionUser();
      let userId = getSafeUserId(userObj);
      if (!userId) {
        const { data: authData } = await supabase.auth.getUser();
        userId = getSafeUserId(authData?.user);
      }
      if (!userId) {
        const { data: existingSess } = await supabase
          .from('sessoes_trabalho')
          .select('user_id')
          .not('user_id', 'is', null)
          .limit(1);
        userId = getSafeUserId(
          (existingSess as Array<{ user_id?: string | null }> | null)?.[0]?.user_id
        );
      }
      if (!userId) {
        const { data: existingProd } = await supabase
          .from('apontamentos_producao')
          .select('user_id')
          .not('user_id', 'is', null)
          .limit(1);
        userId = getSafeUserId(
          (existingProd as Array<{ user_id?: string | null }> | null)?.[0]?.user_id
        );
      }

      if (!sessoesTestes || sessoesTestes.length === 0) {
        const realMachines = await fetchMaquinasBase();
        const ops = await fetchOperacoesCanonicasAtivas();
        const realProcessos =
          ops.map((p) => p.operacao_nome).filter(Boolean).length > 0
            ? ops.map((p) => p.operacao_nome).filter(Boolean)
            : [
                'Usinagem da Haste',
                'Prensagem do Mancal',
                'Aperto do Flange',
                'Solda da Carcaça',
                'Teste de Pressão',
              ];

        const maquinasFakes: Array<Omit<SessaoTrabalhoRow, 'id' | 'created_at'>> = [];
        const totalCriar = 30;
        const usedOperadoras = new Set<string>();

        for (let i = 0; i < totalCriar; i++) {
          const realRow = realMachines[i % Math.max(1, realMachines.length)] || {};
          const num_maq = String(realRow.num_maquina || realRow.numero || i + 1).trim();
          let baseOperadora = String(realRow.operadora_nome || realRow.operadora || '')
            .trim()
            .toUpperCase();

          if (!baseOperadora || usedOperadoras.has(baseOperadora)) {
            const candidate = catalogs.listaOperadoras.find(
              (op) => op && !usedOperadoras.has(op.toUpperCase())
            );
            if (candidate) {
              baseOperadora = candidate.toUpperCase();
            } else if (baseOperadora) {
              baseOperadora = `${baseOperadora} (${i + 1})`;
            } else {
              baseOperadora = `OPERADORA SIMULADA ${i + 1}`;
            }
          }

          let finalOperadora = baseOperadora;
          let counter = 1;
          while (usedOperadoras.has(finalOperadora)) {
            finalOperadora = `${baseOperadora} ${counter}`;
            counter++;
          }
          usedOperadoras.add(finalOperadora);

          const tipo = String(realRow.tipo_maquina || 'CNC').trim().toUpperCase();
          const operacao = String(
            realRow.operacao_nome || realProcessos[i % realProcessos.length] || 'CADÊNCIA'
          )
            .trim()
            .toUpperCase();
          const codCurto =
            realRow.codigo_manual_curto ||
            realRow.codigo_curto ||
            `C${num_maq.padStart(2, '0')}${Math.random().toString(36).substring(2, 5).toUpperCase()}`;

          maquinasFakes.push({
            codigo_manual_curto: codCurto,
            num_maquina: num_maq,
            operadora_nome: finalOperadora,
            hora_extra: 'n',
            tipo_maquina: tipo,
            lado: 'Único',
            lote: 'L-TESTE-Y6',
            operacao_nome: operacao,
            materia_prima_inicial: 1000,
            horario_inicio: '07:00:00',
            user_id: userId,
            observacao: 'Sessão simulada (Y6)',
          });
        }

        await inserirSessoesEmLote(maquinasFakes);
        showAlert(
          'success',
          'SUCESSO: 30 Máquinas Ativas de Teste com dados reais iniciadas com sucesso!'
        );
      } else {
        const numApontamentos = Math.floor(Math.random() * 6) + 5;
        const shuffled = [...(sessoesTestes as SessaoTrabalhoRow[])].sort(
          () => 0.5 - Math.random()
        );
        const selecionadas = shuffled.slice(0, numApontamentos);

        const agora = new Date();
        const horaStr = agora.toLocaleTimeString('pt-BR', { hour12: false });
        const diaStr = agora.toISOString().split('T')[0];

        const producoes = selecionadas.map((sessao) => ({
          data: diaStr,
          operadora_nome: sessao.operadora_nome,
          hora_extra: sessao.hora_extra || 'n',
          operacao_nome: sessao.operacao_nome,
          tipo_maquina: sessao.tipo_maquina,
          lote: sessao.lote,
          num_maquina: sessao.num_maquina,
          lado: sessao.lado,
          codigo_manual_curto: sessao.codigo_manual_curto,
          horario_inicio: '07:00:00',
          horario_termino: horaStr,
          producao_conforme: Math.floor(Math.random() * 41) + 10,
          retrabalho_proprio: 0,
          retrabalho_terceiro: 0,
          refugo: 0,
          motivo_ocorrencia: 'Produção Normal',
          user_id: userId,
          materia_prima_inicial: 1000,
          observacao: 'Apontamento simulado',
          status: 'pendente',
        }));

        await inserirApontamento(producoes);
        showAlert('success', 'SUCESSO: Produção aleatória simulada e salva com sucesso!');
      }
    } catch (e) {
      showAlert('error', `Erro na simulação Y6: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      cameraRefPlaceholder.current.resumeCamera();
      setIsScanning(true);
      isProcessingScan.current = false;
      setIsSearchingSessao(false);
      setManualCodeInput('');
    }
  }, [catalogs.listaOperadoras, showAlert]);

  const processarTextoQR = useCallback(
    async (textoLido: string) => {
      if (isProcessingScan.current) return;
      isProcessingScan.current = true;
      setIsSearchingSessao(true);

      const codigoCru = textoLido.trim().toUpperCase();
      let codigo = codigoCru;
      let tipoMaquinaPadrao = '';
      if (codigoCru.includes('|')) {
        const partes = codigoCru.split('|');
        codigo = partes[0].trim();
        tipoMaquinaPadrao = partes[1] ? partes[1].trim() : '';
      }

      if (codigo === 'Y7') {
        await handleY7Command();
        return;
      }

      if (codigo === 'Y6') {
        await handleY6Command();
        return;
      }

      playBeep();
      cameraRefPlaceholder.current.pauseCamera();
      setIsScanning(false);

      try {
        let sessaoEncontrada: SessaoTrabalhoRow | null = null;

        if (codigo.length === 6) {
          setOfflineSessoes((prev) => prev.filter((s) => isSessaoDeHoje(s)));
          sessaoEncontrada =
            offlineSessoes.find((s) => s.codigo_manual_curto === codigo && isSessaoDeHoje(s)) ||
            null;

          if (!sessaoEncontrada) {
            sessaoEncontrada = await buscarSessoesPorCodigoCurto(codigo);
          }

          if (sessaoEncontrada) {
            const targetSess = sessaoEncontrada;
            const infoRecente = await verificarContagemRecente(targetSess.num_maquina);
            if (infoRecente.recente) {
              setConfirmDialogAction({
                action: 'custom',
                title: 'Máquina Já Escaneada',
                message: `A contagem da Máquina ${targetSess.num_maquina} já foi finalizada há pouco (${infoRecente.segundos}s atrás${
                  infoRecente.horarioTermino ? `, às ${infoRecente.horarioTermino}` : ''
                }).`,
                subMessage:
                  'A última contagem desta máquina já foi gravada com sucesso. Tem certeza de que deseja abrir uma nova contagem agora?',
                confirmLabel: 'Sim, Continuar',
                cancelLabel: 'Não, Cancelar',
                btnColor: 'bg-amber-600 hover:bg-amber-500',
                onConfirm: () => abrirSessaoContagem(targetSess),
                onCancel: () => retomarScanner(false),
              });
            } else {
              await abrirSessaoContagem(targetSess);
            }
          } else {
            const registros = await buscarApontamentosPorCodigoCurto(codigo);
            if (registros.length > 0) {
              showAlert(
                'warning',
                'Este processo já foi encerrado. Para iniciar um novo, escaneie o QR Code ou digite o número da máquina.'
              );
              retomarScanner(false);
              return;
            }
            showAlert('error', 'Código inválido. Verifique o código e tente novamente.');
            retomarScanner(false);
            return;
          }
        } else {
          const cleanCodigo = codigo.replace(/^MQ-?/i, '');
          setOfflineSessoes((prev) => prev.filter((s) => isSessaoDeHoje(s)));
          sessaoEncontrada =
            offlineSessoes.find(
              (s) =>
                (s.num_maquina === codigo ||
                  s.num_maquina === cleanCodigo ||
                  s.num_maquina === `MQ-${cleanCodigo}`) &&
                isSessaoDeHoje(s)
            ) || null;

          if (!sessaoEncontrada) {
            sessaoEncontrada = await buscarSessoesPorMaquina(codigo, cleanCodigo);
          }

          if (sessaoEncontrada) {
            const targetSess = sessaoEncontrada;
            const infoRecente = await verificarContagemRecente(targetSess.num_maquina);
            if (infoRecente.recente) {
              setConfirmDialogAction({
                action: 'custom',
                title: 'Máquina Já Escaneada',
                message: `A contagem da Máquina ${targetSess.num_maquina} já foi finalizada há pouco (${infoRecente.segundos}s atrás${
                  infoRecente.horarioTermino ? `, às ${infoRecente.horarioTermino}` : ''
                }).`,
                subMessage:
                  'A última contagem desta máquina já foi gravada com sucesso. Tem certeza de que deseja abrir uma nova contagem agora?',
                confirmLabel: 'Sim, Continuar',
                cancelLabel: 'Não, Cancelar',
                btnColor: 'bg-amber-600 hover:bg-amber-500',
                onConfirm: () => abrirSessaoContagem(targetSess),
                onCancel: () => retomarScanner(false),
              });
            } else {
              await abrirSessaoContagem(targetSess);
            }
          } else {
            const infoRecente = await verificarContagemRecente(codigo);
            if (infoRecente.recente) {
              setConfirmDialogAction({
                action: 'custom',
                title: 'Máquina Já Escaneada',
                message: `A contagem da Máquina ${codigo} já foi finalizada há pouco (${infoRecente.segundos}s atrás${
                  infoRecente.horarioTermino ? `, às ${infoRecente.horarioTermino}` : ''
                }).`,
                subMessage:
                  'A última contagem desta máquina já foi gravada com sucesso. Tem certeza de que deseja iniciar um novo processo agora?',
                confirmLabel: 'Sim, Iniciar Processo',
                cancelLabel: 'Não, Cancelar',
                btnColor: 'bg-amber-600 hover:bg-amber-500',
                onConfirm: () => abrirNovoProcessoCenarioA(codigo, tipoMaquinaPadrao),
                onCancel: () => retomarScanner(false),
              });
              return;
            }
            await abrirNovoProcessoCenarioA(codigo, tipoMaquinaPadrao);
          }
        }
      } catch (err) {
        console.error('[Terminal Supabase] Erro ao buscar sessões ativas:', err);
        showAlert(
          'error',
          `Erro ao consultar sessões ativas: ${err instanceof Error ? err.message : String(err)}`
        );
        retomarScanner(false);
      } finally {
        setIsSearchingSessao(false);
        setManualCodeInput('');
      }
    },
    [
      handleY7Command,
      handleY6Command,
      offlineSessoes,
      verificarContagemRecente,
      abrirSessaoContagem,
      abrirNovoProcessoCenarioA,
      retomarScanner,
      showAlert,
    ]
  );

  const camera = useQrCamera({
    isOverlayMode,
    onDecode: processarTextoQR,
  });
  useEffect(() => {
    cameraRefPlaceholder.current = {
      resumeCamera: camera.resumeCamera,
      pauseCamera: camera.pauseCamera,
    };
  }, [camera.resumeCamera, camera.pauseCamera]);

  useEffect(() => {
    if (pendingScanCode && pendingScanCode.trim()) {
      const trimmed = pendingScanCode.trim();
      void Promise.resolve().then(() => {
        void processarTextoQR(trimmed);
        if (onClearPendingScanCode) {
          onClearPendingScanCode();
        }
      });
    }
  }, [pendingScanCode, onClearPendingScanCode, processarTextoQR]);

  const simularCodigoManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCodeInput.trim()) return;
    void processarTextoQR(manualCodeInput.trim());
  };

  const handleSalvarCenarioA = useCallback(async () => {
    const erroValidacao = validarFormularioCenarioA({
      operadora: formOperadora,
      operacao: formOperacao,
      lote: formLote,
      lado: formLado,
      tipoMaquina: formTipoMaquina,
    });
    if (erroValidacao) {
      showAlert('warning', erroValidacao);
      return;
    }

    setIsSaving(true);
    const nomeOperadoraSanitizado = sanitizeInput(formOperadora, 100).toUpperCase();

    try {
      const sessaoAtivaDb = await buscarSessaoAtivaPorOperadora(nomeOperadoraSanitizado);
      const sessaoAtivaExistente =
        sessaoAtivaDb ||
        offlineSessoes.find(
          (s) =>
            isSessaoDeHoje(s) &&
            String(s.operadora_nome || '').trim().toUpperCase() === nomeOperadoraSanitizado
        );

      if (sessaoAtivaExistente) {
        setIsSaving(false);
        const maquinaAlocada = sessaoAtivaExistente.num_maquina || 'desconhecida';
        showAlert(
          'error',
          `FALHA DE ALOCAÇÃO: A operadora ${nomeOperadoraSanitizado} já está trabalhando ativamente na Máquina ${maquinaAlocada}. Você deve encerrar o processo dela na Máquina ${maquinaAlocada} antes de alocá-la nesta nova máquina!`
        );
        return;
      }
    } catch (checkErr) {
      console.error('[Terminal Supabase] Exceção ao verificar operadora ativa:', checkErr);
      const sessaoOffline = offlineSessoes.find(
        (s) =>
          isSessaoDeHoje(s) &&
          String(s.operadora_nome || '').trim().toUpperCase() === nomeOperadoraSanitizado
      );
      if (sessaoOffline) {
        setIsSaving(false);
        const maquinaAlocada = sessaoOffline.num_maquina || 'desconhecida';
        showAlert(
          'error',
          `FALHA DE ALOCAÇÃO: A operadora ${nomeOperadoraSanitizado} já está trabalhando ativamente na Máquina ${maquinaAlocada}. Você deve encerrar o processo dela na Máquina ${maquinaAlocada} antes de alocá-la nesta nova máquina!`
        );
        return;
      }
    }

    let horarioInicio = new Date().toTimeString().split(' ')[0];
    if (formHoraInicio && formHoraInicio.trim()) {
      const parts = formHoraInicio.trim().split(':');
      if (parts.length >= 2) {
        const hh = parts[0].padStart(2, '0');
        const mm = parts[1].padStart(2, '0');
        const ss = parts[2] ? parts[2].padStart(2, '0') : '00';
        horarioInicio = `${hh}:${mm}:${ss}`;
      }
    }

    const userObj = getLocalSessionUser();
    const userId = getSafeUserId(userObj);
    const aptNome = getApontadoraPrimeiroNome(userObj);
    const obsFinal = sanitizeInput(
      formObservacao.trim() ? `[${horarioInicio.slice(0, 5)}] ${formObservacao.trim()}` : '',
      150
    );
    const dataHojeIso = getLocalTodayIso();
    const horaExtraCalculada = calcularHoraExtraAutomatica(dataHojeIso, horarioInicio);

    const novaSessao: Omit<SessaoTrabalhoRow, 'id' | 'created_at'> = {
      num_maquina: sanitizeInput(formMaquina, 50).toUpperCase(),
      codigo_manual_curto: sanitizeInput(formCodigoCurto, 50),
      operadora_nome: nomeOperadoraSanitizado,
      operacao_nome: sanitizeInput(formOperacao, 100).toUpperCase(),
      lote: sanitizeInput(formLote, 100).toUpperCase(),
      lado: formLado,
      tipo_maquina: sanitizeInput(formTipoMaquina, 100).toUpperCase(),
      hora_extra: horaExtraCalculada,
      horario_inicio: horarioInicio,
      data: dataHojeIso,
      user_id: userId,
      apontadora_nome: aptNome,
      materia_prima_inicial: Number(formMateriaPrima) || 0,
      observacao: obsFinal,
    };

    const ultimoTerminoBanco = await obterUltimoHorarioApontamentoMaquina(
      novaSessao.num_maquina,
      dataHojeIso,
      todosRegistrosGravados
    );
    if (ultimoTerminoBanco) {
      const ultimoTerminoMin = timeToMinutes(ultimoTerminoBanco);
      const inicioMin = timeToMinutes(horarioInicio);
      if (inicioMin < ultimoTerminoMin) {
        setIsSaving(false);
        showAlert(
          'warning',
          `A Máquina ${novaSessao.num_maquina} já possui apontamentos registrados até às ${ultimoTerminoBanco} hoje. O novo processo não pode iniciar antes deste horário (horário informado: ${horarioInicio.slice(
            0,
            5
          )}).\n\nOrientação: Ajuste o horário de início para às ${ultimoTerminoBanco} ou posterior para prosseguir.`,
          'HORÁRIO INVERTIDO'
        );
        return;
      }
    }

    try {
      await encerrarSessaoPorMaquina(novaSessao.num_maquina);
      await criarSessaoTrabalho(novaSessao);

      showAlert(
        'success',
        `Sessão do terminal iniciada com sucesso real para a máquina ${novaSessao.num_maquina}!`
      );
      retomarScanner(false);
      await carregarBaseDeDados();
      window.dispatchEvent(new CustomEvent('refresh-apontamentos'));
    } catch (err) {
      console.error('[Terminal Supabase] Erro ao criar sessão ativa:', err);
      const safeErrorMsg = getSafeErrorMessage(err);
      const fallbackSessao: SessaoTrabalhoRow = {
        ...novaSessao,
        id: 'offline-' + Math.random().toString(36).substring(2, 9),
        offline: true,
      };
      setOfflineSessoes((prev) => [...prev, fallbackSessao]);
      showAlert(
        'warning',
        `${safeErrorMsg} Sessão iniciada temporariamente offline para a máquina ${novaSessao.num_maquina}.`
      );
      retomarScanner(false);
    } finally {
      setIsSaving(false);
    }
  }, [
    formOperadora,
    formOperacao,
    formLote,
    formLado,
    formTipoMaquina,
    formHoraInicio,
    formObservacao,
    formMaquina,
    formCodigoCurto,
    formMateriaPrima,
    offlineSessoes,
    todosRegistrosGravados,
    showAlert,
    retomarScanner,
    carregarBaseDeDados,
  ]);

  const handleSalvarQualidade = useCallback(async () => {
    if (!activeSession) return;
    setIsSaving(true);
    const userObj = getLocalSessionUser();
    const userId = getSafeUserId(userObj);

    const novaQualidadeRegistro = {
      data: new Date().toISOString().split('T')[0],
      operadora_nome: activeSession.operadora_nome,
      hora_extra: activeSession.hora_extra || 'n',
      operacao_nome: activeSession.operacao_nome,
      tipo_maquina: activeSession.tipo_maquina,
      lote: activeSession.lote,
      num_maquina: activeSession.num_maquina,
      lado: activeSession.lado,
      horario_inicio: activeSession.horario_inicio,
      horario_termino: new Date().toTimeString().split(' ')[0],
      parada_refeicao: '00:00:00',
      producao_conforme: 0,
      retrabalho_proprio: Number(retrabalhoProprio) || 0,
      retrabalho_terceiro: Number(retrabalhoTerceiro) || 0,
      refugo: Number(qualidadeRefugo) || 0,
      motivo_ocorrencia: 'Ajuste de Qualidade',
      user_id: userId,
      observacao: 'Ajuste de Qualidade',
      status: 'pendente',
    };

    try {
      await inserirApontamento(novaQualidadeRegistro);
      showAlert(
        'success',
        `Ajuste de Qualidade lançado com sucesso na máquina ${activeSession.num_maquina}!`
      );
      retomarScanner(false);
      await carregarBaseDeDados();
      window.dispatchEvent(new CustomEvent('refresh-apontamentos'));
    } catch (err) {
      console.error('[Terminal Supabase] Erro ao gravar ajuste de qualidade:', err);
      const safeErrorMsg = getSafeErrorMessage(err);
      const fallbackQualidade: ApontamentoProducaoRow = {
        ...(novaQualidadeRegistro as unknown as ApontamentoProducaoRow),
        id: 'offline-qualidade-' + Math.random().toString(36).substring(2, 9),
        created_at: new Date().toISOString(),
        offline: true,
      };
      setTodosRegistrosGravados((prev) => [fallbackQualidade, ...prev]);
      showAlert(
        'warning',
        `${safeErrorMsg} Ajuste de qualidade lançado offline na máquina ${activeSession.num_maquina}.`
      );
      retomarScanner(false);
    } finally {
      setIsSaving(false);
    }
  }, [
    activeSession,
    retrabalhoProprio,
    retrabalhoTerceiro,
    qualidadeRefugo,
    showAlert,
    retomarScanner,
    carregarBaseDeDados,
  ]);

  const handleConfirmarManutencao = useCallback(async () => {
    setIsSaving(true);
    try {
      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);
      const horarioInicio = new Date().toTimeString().split(' ')[0];

      await registrarChamadoManutencao({
        num_maquina: activeSession?.num_maquina,
        operadora_nome: activeSession?.operadora_nome,
        operacao_nome: activeSession?.operacao_nome,
        descricao: manutencaoDesc.trim() || 'Chamado de manutenção solicitado',
        horario_inicio: horarioInicio,
        user_id: userId,
      });

      showAlert('success', 'Chamado de manutenção registrado com sucesso!');
      setShowManutencaoForm(false);
      setManutencaoDesc('');
    } catch (err) {
      console.error('[Terminal] Erro ao salvar chamado de manutenção:', err);
      showAlert(
        'error',
        `Falha ao registrar manutenção: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setIsSaving(false);
    }
  }, [activeSession, manutencaoDesc, showAlert]);

  const handleSalvarCenarioB = useCallback(
    async (mudarProcesso: boolean = false, finalizarProcessoCompleto: boolean = false) => {
      if (!activeSession) return;
      const cConforme = prodConforme === '' || prodConforme === null ? 0 : Number(prodConforme);
      const cRetrabalhoP = Number(retrabalhoProprio) || 0;
      const cRetrabalhoT = Number(retrabalhoTerceiro) || 0;
      const cRefugo = Number(refugo) || 0;

      const loteFinal = sanitizeInput(
        cenarioBLote?.trim() || activeSession.lote || '',
        100
      ).toUpperCase();

      const erroValidacao = validarFormularioCenarioB({
        lote: loteFinal,
        lado: cenarioBLado,
        prodConforme: cConforme,
        retrabalhoProprio: cRetrabalhoP,
        retrabalhoTerceiro: cRetrabalhoT,
        refugo: cRefugo,
      });
      if (erroValidacao) {
        showAlert('warning', erroValidacao);
        return;
      }

      setIsSaving(true);

      const fallbackTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
      const timeToUse = cenarioBHorarioTermino || fallbackTime;
      const horarioTermino = `${timeToUse}:00`;

      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);

      const horIniStr = formatToTimeString(activeSession.horario_inicio);
      const dataRegistro = getSessaoLocalDateIso(activeSession) || getLocalTodayIso();
      const ultimoTerminoBanco = await obterUltimoHorarioApontamentoMaquina(
        activeSession.num_maquina,
        dataRegistro,
        todosRegistrosGravados
      );

      const checkHorario = validarHorarioTerminoCenarioB(
        activeSession.horario_inicio,
        timeToUse,
        ultimoTerminoBanco,
        activeSession.num_maquina
      );
      if (!checkHorario.valido && checkHorario.mensagem) {
        setIsSaving(false);
        showAlert('warning', checkHorario.mensagem, 'HORÁRIO INVERTIDO');
        return;
      }

      let opPausas: CronogramaPausaRow | null = null;
      let pausasJaConcedidasHoje: PausasConcedidasHoje = {
        cafeManha: false,
        almoco: false,
        cafeTarde: false,
      };

      try {
        if (activeSession.operadora_nome) {
          const opNomeRaw = activeSession.operadora_nome.trim();
          const targetNormalized = removerAcentos(opNomeRaw).toUpperCase();

          const pData = await fetchCronogramaPausas();
          opPausas =
            pData.find(
              (p) =>
                p.operadora_nome &&
                removerAcentos(p.operadora_nome).toUpperCase() === targetNormalized
            ) || null;

          const regHoje = await buscarPausasRegistradasHojeOperadora(
            getLocalTodayIso(),
            opNomeRaw
          );
          pausasJaConcedidasHoje = detectarPausasJaConcedidas(regHoje, opPausas);
        }
      } catch (errPausas) {
        console.warn('Erro ao consultar cronograma e histórico de pausas:', errPausas);
      }

      const sessaoEhDeHoje = isSessaoDeHoje(activeSession);
      const horaExtraCalculadaB =
        activeSession.hora_extra === 's'
          ? 's'
          : calcularHoraExtraAutomatica(dataRegistro, horarioTermino);

      const novoRegistroDefinitivo = {
        data: dataRegistro,
        operadora_nome: activeSession.operadora_nome,
        hora_extra: horaExtraCalculadaB,
        operacao_nome: activeSession.operacao_nome,
        tipo_maquina: activeSession.tipo_maquina,
        lote: loteFinal,
        num_maquina: activeSession.num_maquina,
        lado: cenarioBLado,
        codigo_manual_curto: activeSession.codigo_manual_curto,
        horario_inicio: horIniStr,
        horario_termino: horarioTermino,
        parada_refeicao: calcularParadaRefeicao(
          horIniStr,
          horarioTermino,
          opPausas,
          pausasJaConcedidasHoje
        ),
        producao_conforme: cConforme,
        retrabalho_proprio: cRetrabalhoP,
        retrabalho_terceiro: cRetrabalhoT,
        refugo: cRefugo,
        motivo_ocorrencia: 'Produção Normal',
        user_id: userId,
        apontadora_nome: getApontadoraPrimeiroNome(userObj),
        materia_prima_inicial: Number(activeSession.materia_prima_inicial) || 0,
        observacao: sanitizeInput(
          [
            activeSession.observacao,
            cenarioBObservacao.trim()
              ? `[${horarioTermino.slice(0, 5)}] ${cenarioBObservacao.trim()}`
              : '',
          ]
            .filter(Boolean)
            .join(' | '),
          150
        ),
        draft_payload: {
          apontadora_nome: getApontadoraPrimeiroNome(userObj),
        },
        status: 'pendente',
      };

      try {
        await inserirApontamento(novoRegistroDefinitivo);

        registrarFimDeContagem(
          activeSession.num_maquina,
          horarioTermino,
          activeSession.codigo_manual_curto || undefined
        );

        await encerrarSessaoPorMaquina(activeSession.num_maquina, activeSession.id);

        setOfflineSessoes((prev) =>
          prev.filter(
            (s) => s.num_maquina !== activeSession.num_maquina && s.id !== activeSession.id
          )
        );

        if (finalizarProcessoCompleto || !sessaoEhDeHoje) {
          showAlert(
            'success',
            `Apontamento finalizado e encerrado com sucesso na máquina ${activeSession.num_maquina}!`
          );
          retomarScanner(false);
        } else if (!mudarProcesso) {
          const dataHojeAtual = getLocalTodayIso();
          await criarSessaoTrabalho({
            num_maquina: activeSession.num_maquina,
            codigo_manual_curto: activeSession.codigo_manual_curto,
            operadora_nome: activeSession.operadora_nome,
            operacao_nome: activeSession.operacao_nome,
            lote: loteFinal,
            lado: cenarioBLado,
            tipo_maquina: activeSession.tipo_maquina,
            hora_extra: calcularHoraExtraAutomatica(dataHojeAtual, horarioTermino),
            horario_inicio: horarioTermino,
            data: dataHojeAtual,
            user_id: userId,
            apontadora_nome: getApontadoraPrimeiroNome(userObj),
            materia_prima_inicial: Number(activeSession.materia_prima_inicial) || 0,
            observacao: [
              activeSession.observacao,
              cenarioBObservacao.trim()
                ? `[${horarioTermino.slice(0, 5)}] ${cenarioBObservacao.trim()}`
                : '',
            ]
              .filter(Boolean)
              .join(' | '),
          });

          showAlert(
            'success',
            `Apontamento gravado com sucesso! Próximo ciclo de contagem iniciado na máquina ${activeSession.num_maquina}.`
          );
          retomarScanner(false);
        } else {
          const maquinaAtual = activeSession.num_maquina;
          setActiveSession(null);

          setFormMaquina(maquinaAtual);
          setFormCodigoCurto(gerarCodigoManualCurto());
          setFormOperadora(activeSession.operadora_nome);
          setFormOperacao('');
          setOperacaoSearchQuery('');
          setFormLote('');
          setFormLado('');
          setFormTipoMaquina(activeSession.tipo_maquina);
          setFormHoraExtra(activeSession.hora_extra === 's');
          setFormHoraInicio(timeToUse);

          showAlert(
            'info',
            'PROCESSO FINALIZADO COM SUCESSO E PRODUÇÃO REGISTRADA',
            'PROCESSO FINALIZADO'
          );
          setShowScenarioA(true);
        }

        await carregarBaseDeDados();
        window.dispatchEvent(new CustomEvent('refresh-apontamentos'));
      } catch (err) {
        console.error('[Terminal Supabase] Erro ao processar apontamento:', err);
        const safeErrorMsg = getSafeErrorMessage(err);

        const fallbackRegistro: ApontamentoProducaoRow = {
          ...(novoRegistroDefinitivo as unknown as ApontamentoProducaoRow),
          id: 'offline-registro-' + Math.random().toString(36).substring(2, 9),
          created_at: new Date().toISOString(),
          offline: true,
        };
        setTodosRegistrosGravados((prev) => [fallbackRegistro, ...prev]);
        setOfflineSessoes((prev) => prev.filter((s) => s.id !== activeSession.id));

        if (finalizarProcessoCompleto || !sessaoEhDeHoje) {
          showAlert(
            'warning',
            `${safeErrorMsg} Apontamento finalizado offline (em memória) na máquina ${activeSession.num_maquina}.`
          );
          retomarScanner(false);
        } else if (!mudarProcesso) {
          const dataHojeAtual = getLocalTodayIso();
          const novaSessaoRecriada: SessaoTrabalhoRow = {
            num_maquina: activeSession.num_maquina,
            codigo_manual_curto: activeSession.codigo_manual_curto,
            operadora_nome: activeSession.operadora_nome,
            operacao_nome: activeSession.operacao_nome,
            lote: loteFinal,
            lado: cenarioBLado,
            tipo_maquina: activeSession.tipo_maquina,
            hora_extra: calcularHoraExtraAutomatica(dataHojeAtual, horarioTermino),
            horario_inicio: horarioTermino,
            data: dataHojeAtual,
            user_id: userId,
            apontadora_nome: getApontadoraPrimeiroNome(userObj),
            materia_prima_inicial: Number(activeSession.materia_prima_inicial) || 0,
            id: 'offline-' + Math.random().toString(36).substring(2, 9),
            offline: true,
          };
          setOfflineSessoes((prev) => [...prev, novaSessaoRecriada]);
          showAlert(
            'warning',
            `${safeErrorMsg} Apontamento salvo offline (em memória). Próximo ciclo iniciado na máquina ${activeSession.num_maquina}.`
          );
          retomarScanner(false);
        } else {
          const maquinaAtual = activeSession.num_maquina;
          setActiveSession(null);

          setFormMaquina(maquinaAtual);
          setFormCodigoCurto(gerarCodigoManualCurto());
          setFormOperadora(activeSession.operadora_nome);
          setFormOperacao('');
          setOperacaoSearchQuery('');
          setFormLote('');
          setFormLado('');
          setFormTipoMaquina(activeSession.tipo_maquina);
          setFormHoraExtra(activeSession.hora_extra === 's');

          showAlert(
            'info',
            'PROCESSO FINALIZADO COM SUCESSO E PRODUÇÃO REGISTRADA',
            'PROCESSO FINALIZADO'
          );
          setShowScenarioA(true);
        }
      } finally {
        setIsSaving(false);
      }
    },
    [
      activeSession,
      prodConforme,
      retrabalhoProprio,
      retrabalhoTerceiro,
      refugo,
      cenarioBLote,
      cenarioBLado,
      cenarioBHorarioTermino,
      cenarioBObservacao,
      todosRegistrosGravados,
      registrarFimDeContagem,
      showAlert,
      retomarScanner,
      carregarBaseDeDados,
    ]
  );

  const handleConfirmarAcaoB = useCallback(async () => {
    if (!confirmDialogAction) return;
    const { action, onConfirm } = confirmDialogAction;
    setConfirmDialogAction(null);

    if (onConfirm) {
      await onConfirm();
      return;
    }

    setShowBConfirmationModal(false);

    if (action === 'salvar') {
      await handleSalvarCenarioB(false);
    } else if (action === 'mudar_processo') {
      await handleSalvarCenarioB(true);
    } else if (action === 'encerrar_maquina') {
      await handleSalvarCenarioB(false, true);
    }
  }, [confirmDialogAction, handleSalvarCenarioB]);

  const handleRevisarESalvarCenarioB = useCallback(async () => {
    const cConforme = prodConforme === '' || prodConforme === null ? 0 : Number(prodConforme);
    const cRetrabalhoP = Number(retrabalhoProprio) || 0;
    const cRetrabalhoT = Number(retrabalhoTerceiro) || 0;
    const cRefugo = Number(refugo) || 0;

    const erroValidacao = validarFormularioCenarioB({
      lote: cenarioBLote || '',
      lado: cenarioBLado,
      prodConforme: cConforme,
      retrabalhoProprio: cRetrabalhoP,
      retrabalhoTerceiro: cRetrabalhoT,
      refugo: cRefugo,
    });
    if (erroValidacao) {
      showAlert('warning', erroValidacao);
      return;
    }

    if (!activeSession) return;
    const fallbackTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
    const terminoSelecionadoStr = cenarioBHorarioTermino || fallbackTime;
    const dataRegistro = getSessaoLocalDateIso(activeSession) || getLocalTodayIso();
    const ultimoTerminoBanco = await obterUltimoHorarioApontamentoMaquina(
      activeSession.num_maquina,
      dataRegistro,
      todosRegistrosGravados
    );

    const checkHorario = validarHorarioTerminoCenarioB(
      activeSession.horario_inicio,
      terminoSelecionadoStr,
      ultimoTerminoBanco,
      activeSession.num_maquina
    );
    if (!checkHorario.valido && checkHorario.mensagem) {
      showAlert('warning', checkHorario.mensagem, 'HORÁRIO INVERTIDO');
      return;
    }

    setShowBConfirmationModal(true);
  }, [
    prodConforme,
    retrabalhoProprio,
    retrabalhoTerceiro,
    refugo,
    cenarioBLote,
    cenarioBLado,
    activeSession,
    cenarioBHorarioTermino,
    todosRegistrosGravados,
    showAlert,
  ]);

  return {
    camera,
    catalogs,
    segundoProcesso,
    isScanning,
    manualCodeInput,
    setManualCodeInput,
    isSearchingSessao,
    simularCodigoManual,
    activeSession,
    showScenarioA,
    formMaquina,
    formOperadora,
    setFormOperadora,
    formOperacao,
    setFormOperacao,
    formLote,
    setFormLote,
    formLado,
    setFormLado,
    formTipoMaquina,
    formHoraExtra,
    setFormHoraExtra,
    setFormMateriaPrima,
    formHoraInicio,
    setFormHoraInicio,
    formObservacao,
    setFormObservacao,
    operadoraSearchQuery,
    setOperadoraSearchQuery,
    operacaoSearchQuery,
    setOperacaoSearchQuery,
    folderPath,
    setFolderPath,
    activeWindowA,
    setActiveWindowA,
    cenarioBLado,
    setCenarioBLado,
    cenarioBLote,
    setCenarioBLote,
    cenarioBHorarioTermino,
    setCenarioBHorarioTermino,
    cenarioBObservacao,
    setCenarioBObservacao,
    showObservacaoInput,
    setShowObservacaoInput,
    showManutencaoForm,
    setShowManutencaoForm,
    manutencaoDesc,
    setManutencaoDesc,
    showQualidadeForm,
    setShowQualidadeForm,
    qualidadeRefugo,
    setQualidadeRefugo,
    prodConforme,
    setProdConforme,
    refugo,
    setRefugo,
    retrabalhoProprio,
    setRetrabalhoProprio,
    retrabalhoTerceiro,
    setRetrabalhoTerceiro,
    activeWindow,
    setActiveWindow,
    isSaving,
    showBConfirmationModal,
    setShowBConfirmationModal,
    confirmDialogAction,
    setConfirmDialogAction,
    customAlert,
    setCustomAlert,
    showAlert,
    retomarScanner,
    handleSalvarCenarioA,
    handleSalvarQualidade,
    handleConfirmarManutencao,
    handleRevisarESalvarCenarioB,
    handleConfirmarAcaoB,
  };
}
