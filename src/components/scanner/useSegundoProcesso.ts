import { useCallback, useState } from 'react';
import { formatarHora, formatToTimeString } from '../../domain/tempoProducao';
import { sanitizeInput } from '../../domain/scannerValidation';
import {
  getApontadoraPrimeiroNome,
  getLocalSessionUser,
  getSafeUserId,
} from '../../lib/auth';
import { getLocalTodayIso } from '../../lib/dateUtils';
import { inserirApontamento } from '../../services/apontamentosService';
import {
  atualizarStatusSegundoProcessoPorId,
  buscarSegundoProcessoPausado,
  inserirSegundoProcessoPausado,
  verificarSenhaSegundoProcesso,
} from '../../services/segundoProcessoService';
import { atualizarSessaoPorId } from '../../services/sessoesService';
import type {
  SegundoProcessoPausadoRow,
  SessaoTrabalhoRow,
} from '../../types/database';
import type { AlertType, ConfirmDialogAction, LadoProducao } from '../../types/scanner';

interface UseSegundoProcessoDeps {
  activeSession: SessaoTrabalhoRow | null;
  setActiveSession: React.Dispatch<React.SetStateAction<SessaoTrabalhoRow | null>>;
  cenarioBLote: string;
  cenarioBLado: LadoProducao;
  cenarioBObservacao: string;
  prodConforme: number | '';
  retrabalhoProprio: number | '';
  retrabalhoTerceiro: number | '';
  qualidadeRefugo: number;
  setProdConforme: (val: number | '') => void;
  showAlert: (type: AlertType, message: string, title?: string) => void;
  setConfirmDialogAction: (action: ConfirmDialogAction | null) => void;
  retomarScanner: (fecharOverlay?: boolean) => void;
}

export function useSegundoProcesso({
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
  retomarScanner,
}: UseSegundoProcessoDeps) {
  const [isSegundoProcessoAtivo, setIsSegundoProcessoAtivo] = useState(false);
  const [processoAbaAtiva, setProcessoAbaAtiva] = useState<'primeiro' | 'segundo'>('primeiro');
  const [showModalSenhaSegundoProcesso, setShowModalSenhaSegundoProcesso] = useState(false);
  const [segundoProcessoPausadoData, setSegundoProcessoPausadoData] =
    useState<SegundoProcessoPausadoRow | null>(null);
  const [senhaInputSegundoProcesso, setSenhaInputSegundoProcesso] = useState('');
  const [showSenhaSegundoProcesso, setShowSenhaSegundoProcesso] = useState(false);
  const [senhaErrorSegundoProcesso, setSenhaErrorSegundoProcesso] = useState<string | null>(null);
  const [isVerificandoSenhaSegundoProcesso, setIsVerificandoSenhaSegundoProcesso] =
    useState(false);

  const [segundoProcOperacao, setSegundoProcOperacao] = useState('');
  const [segundoProcLote, setSegundoProcLote] = useState('');
  const [segundoProcLado, setSegundoProcLado] = useState<LadoProducao>('Único');
  const [segundoProcConforme, setSegundoProcConforme] = useState<number | ''>('');
  const [segundoProcRetProprio, setSegundoProcRetProprio] = useState<number | ''>('');
  const [segundoProcRetTerceiro, setSegundoProcRetTerceiro] = useState<number | ''>('');
  const [segundoProcRefugo, setSegundoProcRefugo] = useState<number | ''>('');
  const [segundoProcHoraInicio, setSegundoProcHoraInicio] = useState<string>('');
  const [segundoProcObservacao, setSegundoProcObservacao] = useState('');
  const [segundoProcSearchOperacao, setSegundoProcSearchOperacao] = useState('');
  const [showSegundoProcOperacaoDropdown, setShowSegundoProcOperacaoDropdown] = useState(false);
  const [showSegundoProcQualidade, setShowSegundoProcQualidade] = useState(false);
  const [isSavingSegundoProcesso, setIsSavingSegundoProcesso] = useState(false);

  const resetSegundoProcessoUi = useCallback(() => {
    setShowModalSenhaSegundoProcesso(false);
    setSenhaInputSegundoProcesso('');
    setSenhaErrorSegundoProcesso(null);
    setSegundoProcSearchOperacao('');
    setShowSegundoProcOperacaoDropdown(false);
  }, []);

  const checarSegundoProcessoAtivo = useCallback(
    async (numMaquina: string, sessao: SessaoTrabalhoRow) => {
      try {
        const pausado = await buscarSegundoProcessoPausado(numMaquina);
        if (pausado) {
          setIsSegundoProcessoAtivo(true);
          setSegundoProcessoPausadoData(pausado);
          setProcessoAbaAtiva('segundo');
          setSegundoProcHoraInicio(formatarHora(sessao.horario_inicio));
          setSegundoProcOperacao(sessao.operacao_nome || '');
          setSegundoProcLote(sessao.lote || '');
          setSegundoProcLado((sessao.lado as LadoProducao) || 'Único');
        } else {
          setIsSegundoProcessoAtivo(false);
          setSegundoProcessoPausadoData(null);
          setProcessoAbaAtiva('primeiro');
        }
      } catch (err) {
        console.warn('Erro ao verificar segundo processo pausado:', err);
      }
    },
    []
  );

  const handleAbrirSegundoProcesso = useCallback(() => {
    if (!activeSession) return;
    const fallbackTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
    setSegundoProcHoraInicio(fallbackTime);
    setSenhaInputSegundoProcesso('');
    setSenhaErrorSegundoProcesso(null);
    setShowModalSenhaSegundoProcesso(true);
  }, [activeSession]);

  const handleConfirmarSenhaEIniciarSegundoProcesso = useCallback(async () => {
    if (!activeSession) return;
    if (!senhaInputSegundoProcesso.trim()) {
      setSenhaErrorSegundoProcesso('Por favor, digite a senha.');
      return;
    }

    setIsVerificandoSenhaSegundoProcesso(true);
    setSenhaErrorSegundoProcesso(null);

    try {
      const userObj = getLocalSessionUser();
      const emailApontadora = (userObj?.email || '').trim().toLowerCase();

      const data = await verificarSenhaSegundoProcesso(
        emailApontadora,
        senhaInputSegundoProcesso.trim()
      );

      if (!data.autorizado) {
        setSenhaErrorSegundoProcesso(
          data.erro ||
            'Senha incorreta. Apenas a apontadora responsável ou a supervisão podem autorizar.'
        );
        return;
      }

      const fallbackTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
      const horaPausa = `${fallbackTime}:00`;
      const userId = getSafeUserId(userObj);

      const pausadoPayload: Omit<SegundoProcessoPausadoRow, 'id' | 'created_at'> = {
        num_maquina: activeSession.num_maquina,
        operadora_nome: activeSession.operadora_nome,
        operacao_nome: activeSession.operacao_nome,
        lote: cenarioBLote?.trim() || activeSession.lote,
        lado: cenarioBLado || activeSession.lado,
        tipo_maquina: activeSession.tipo_maquina,
        hora_extra: activeSession.hora_extra || 'n',
        horario_inicio_original: formatToTimeString(activeSession.horario_inicio),
        horario_pausa: horaPausa,
        materia_prima_inicial: Number(activeSession.materia_prima_inicial) || 0,
        codigo_manual_curto: activeSession.codigo_manual_curto,
        observacao: activeSession.observacao || '',
        apontadora_nome: getApontadoraPrimeiroNome(userObj),
        status: 'pausado',
      };

      const insertedPausa = await inserirSegundoProcessoPausado(pausadoPayload);

      if (Number(prodConforme) > 0 || Number(retrabalhoProprio) > 0 || Number(qualidadeRefugo) > 0) {
        await inserirApontamento({
          data: getLocalTodayIso(),
          num_maquina: activeSession.num_maquina,
          operadora_nome: activeSession.operadora_nome,
          operacao_nome: activeSession.operacao_nome,
          tipo_maquina: activeSession.tipo_maquina,
          lote: sanitizeInput(cenarioBLote?.trim() || activeSession.lote || '', 100).toUpperCase(),
          lado: cenarioBLado || activeSession.lado,
          horario_inicio: formatToTimeString(activeSession.horario_inicio),
          horario_termino: horaPausa,
          producao_conforme: Number(prodConforme) || 0,
          retrabalho_proprio: Number(retrabalhoProprio) || 0,
          retrabalho_terceiro: Number(retrabalhoTerceiro) || 0,
          refugo: Number(qualidadeRefugo) || 0,
          motivo_ocorrencia: 'Produção Normal',
          status: 'pendente',
          hora_extra: activeSession.hora_extra || 'n',
          user_id: userId,
          apontadora_nome: getApontadoraPrimeiroNome(userObj),
          observacao: sanitizeInput(
            `[1º PROCESSO - PAUSA PARA 2º PROCESSO] ${cenarioBObservacao.trim()}`.trim(),
            150
          ),
        });
      }

      if (activeSession.id) {
        await atualizarSessaoPorId(activeSession.id, {
          horario_inicio: horaPausa,
          observacao: '[2º PROCESSO] Em andamento',
        });
      }

      setSegundoProcessoPausadoData(insertedPausa || pausadoPayload);
      setIsSegundoProcessoAtivo(true);
      setProcessoAbaAtiva('segundo');
      setSegundoProcHoraInicio(fallbackTime);
      setSegundoProcOperacao('');
      setSegundoProcLote('');
      setSegundoProcLado('Único');
      setSegundoProcConforme('');
      setSegundoProcRetProprio('');
      setSegundoProcRetTerceiro('');
      setSegundoProcRefugo('');
      setShowModalSenhaSegundoProcesso(false);
      setSenhaInputSegundoProcesso('');

      showAlert(
        'success',
        `1º Processo pausado às ${fallbackTime}! 2º Processo iniciado na máquina ${activeSession.num_maquina}.`
      );
    } catch (err) {
      console.error('Erro no fluxo do 2º processo:', err);
      setSenhaErrorSegundoProcesso(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsVerificandoSenhaSegundoProcesso(false);
    }
  }, [
    activeSession,
    senhaInputSegundoProcesso,
    cenarioBLote,
    cenarioBLado,
    cenarioBObservacao,
    prodConforme,
    retrabalhoProprio,
    retrabalhoTerceiro,
    qualidadeRefugo,
    showAlert,
  ]);

  const handleFinalizarSegundoProcesso = useCallback(async () => {
    if (!activeSession) return;
    if (!segundoProcOperacao.trim()) {
      showAlert(
        'warning',
        'Por favor, selecione o Nome do Processo (Operação) para o 2º processo.'
      );
      return;
    }
    if (!segundoProcLote.trim()) {
      showAlert('warning', 'Por favor, digite o Lote de produção do 2º processo.');
      return;
    }

    const cConforme2 = Number(segundoProcConforme) || 0;
    const cRetProprio2 = Number(segundoProcRetProprio) || 0;
    const cRetTerceiro2 = Number(segundoProcRetTerceiro) || 0;
    const cRefugo2 = Number(segundoProcRefugo) || 0;

    if (cConforme2 === 0 && cRetProprio2 === 0 && cRetTerceiro2 === 0 && cRefugo2 === 0) {
      showAlert('warning', 'Por favor, informe a quantidade de peças conformes do 2º processo.');
      return;
    }

    setIsSavingSegundoProcesso(true);

    try {
      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);
      const fallbackTermino = new Date().toTimeString().split(' ')[0].substring(0, 5);
      const horarioTerminoSegundo = `${fallbackTermino}:00`;
      const horarioInicioSegundo =
        segundoProcHoraInicio.includes(':') && segundoProcHoraInicio.length === 5
          ? `${segundoProcHoraInicio}:00`
          : segundoProcHoraInicio;

      await inserirApontamento({
        data: getLocalTodayIso(),
        num_maquina: activeSession.num_maquina,
        operadora_nome: activeSession.operadora_nome,
        operacao_nome: sanitizeInput(segundoProcOperacao, 100).toUpperCase(),
        tipo_maquina: activeSession.tipo_maquina,
        lote: sanitizeInput(segundoProcLote, 100).toUpperCase(),
        lado: segundoProcLado || 'Único',
        codigo_manual_curto: activeSession.codigo_manual_curto,
        horario_inicio: horarioInicioSegundo,
        horario_termino: horarioTerminoSegundo,
        producao_conforme: cConforme2,
        retrabalho_proprio: cRetProprio2,
        retrabalho_terceiro: cRetTerceiro2,
        refugo: cRefugo2,
        motivo_ocorrencia: 'Produção Normal',
        user_id: userId,
        apontadora_nome: getApontadoraPrimeiroNome(userObj),
        status: 'pendente',
        hora_extra: activeSession.hora_extra || 'n',
        observacao: sanitizeInput(
          [
            '[2º PROCESSO]',
            segundoProcObservacao.trim()
              ? `[${fallbackTermino}] ${segundoProcObservacao.trim()}`
              : '',
          ]
            .filter(Boolean)
            .join(' | '),
          150
        ),
      });

      let originalProc = segundoProcessoPausadoData;
      if (!originalProc) {
        originalProc = await buscarSegundoProcessoPausado(activeSession.num_maquina);
      }

      if (originalProc?.id) {
        await atualizarStatusSegundoProcessoPorId(originalProc.id, 'retomado');
      }

      const sessaoRestaurada = {
        num_maquina: activeSession.num_maquina,
        operadora_nome: originalProc ? originalProc.operadora_nome : activeSession.operadora_nome,
        operacao_nome: originalProc ? originalProc.operacao_nome : activeSession.operacao_nome,
        lote: originalProc ? originalProc.lote : activeSession.lote,
        lado: originalProc ? originalProc.lado : activeSession.lado,
        tipo_maquina: originalProc ? originalProc.tipo_maquina : activeSession.tipo_maquina,
        hora_extra: originalProc ? originalProc.hora_extra : activeSession.hora_extra,
        horario_inicio: horarioTerminoSegundo,
        data: getLocalTodayIso(),
        user_id: userId,
        apontadora_nome: getApontadoraPrimeiroNome(userObj),
        observacao: originalProc?.observacao || '',
      };

      if (activeSession.id) {
        await atualizarSessaoPorId(activeSession.id, sessaoRestaurada);
      }

      setActiveSession((prev) => (prev ? { ...prev, ...sessaoRestaurada } : prev));
      setIsSegundoProcessoAtivo(false);
      setSegundoProcessoPausadoData(null);
      setProcessoAbaAtiva('primeiro');
      setSegundoProcOperacao('');
      setSegundoProcLote('');
      setSegundoProcConforme('');
      setProdConforme('');

      showAlert(
        'success',
        `2º Processo finalizado com sucesso! 1º Processo (${sessaoRestaurada.operacao_nome}) reaberto a partir de ${fallbackTermino}.`
      );
      retomarScanner(false);
    } catch (err) {
      console.error('Erro ao finalizar 2º processo:', err);
      showAlert('error', err instanceof Error ? err.message : 'Erro ao finalizar o 2º processo.');
    } finally {
      setIsSavingSegundoProcesso(false);
    }
  }, [
    activeSession,
    segundoProcOperacao,
    segundoProcLote,
    segundoProcLado,
    segundoProcConforme,
    segundoProcRetProprio,
    segundoProcRetTerceiro,
    segundoProcRefugo,
    segundoProcHoraInicio,
    segundoProcObservacao,
    segundoProcessoPausadoData,
    setActiveSession,
    setProdConforme,
    showAlert,
    retomarScanner,
  ]);

  const executarCancelamentoSegundoProcesso = useCallback(async () => {
    if (!activeSession) return;
    setIsSavingSegundoProcesso(true);
    try {
      let originalProc = segundoProcessoPausadoData;
      if (!originalProc) {
        originalProc = await buscarSegundoProcessoPausado(activeSession.num_maquina);
      }

      if (originalProc?.id) {
        await atualizarStatusSegundoProcessoPorId(originalProc.id, 'cancelado');
      }

      if (originalProc && activeSession.id) {
        await atualizarSessaoPorId(activeSession.id, {
          operacao_nome: originalProc.operacao_nome,
          lote: originalProc.lote,
          lado: originalProc.lado,
          horario_inicio: originalProc.horario_inicio_original,
          observacao: originalProc.observacao || '',
        });

        setActiveSession((prev) =>
          prev
            ? {
                ...prev,
                operacao_nome: originalProc!.operacao_nome,
                lote: originalProc!.lote,
                lado: originalProc!.lado,
                horario_inicio: originalProc!.horario_inicio_original,
                observacao: originalProc!.observacao || '',
              }
            : prev
        );
      }

      setIsSegundoProcessoAtivo(false);
      setSegundoProcessoPausadoData(null);
      setProcessoAbaAtiva('primeiro');
      showAlert('info', '2º Processo cancelado. 1º Processo restaurado.');
    } catch (err) {
      showAlert('error', err instanceof Error ? err.message : 'Erro ao cancelar o 2º processo.');
    } finally {
      setIsSavingSegundoProcesso(false);
    }
  }, [activeSession, segundoProcessoPausadoData, setActiveSession, showAlert]);

  const handleCancelarSegundoProcesso = useCallback(() => {
    setConfirmDialogAction({
      action: 'custom',
      title: 'Cancelar 2º Processo?',
      message: 'Deseja cancelar o 2º processo e retornar ao 1º processo original sem salvar o 2º?',
      subMessage:
        'As alterações do 2º processo serão descartadas e o 1º processo original continuará ativo a partir do horário anterior.',
      confirmLabel: 'Sim, Cancelar 2º Processo',
      cancelLabel: 'Não, Continuar no 2º',
      btnColor: 'bg-rose-600 hover:bg-rose-500',
      onConfirm: executarCancelamentoSegundoProcesso,
    });
  }, [setConfirmDialogAction, executarCancelamentoSegundoProcesso]);

  return {
    isSegundoProcessoAtivo,
    processoAbaAtiva,
    setProcessoAbaAtiva,
    showModalSenhaSegundoProcesso,
    setShowModalSenhaSegundoProcesso,
    senhaInputSegundoProcesso,
    setSenhaInputSegundoProcesso,
    showSenhaSegundoProcesso,
    setShowSenhaSegundoProcesso,
    senhaErrorSegundoProcesso,
    setSenhaErrorSegundoProcesso,
    isVerificandoSenhaSegundoProcesso,
    segundoProcOperacao,
    setSegundoProcOperacao,
    segundoProcLote,
    setSegundoProcLote,
    segundoProcLado,
    setSegundoProcLado,
    segundoProcConforme,
    setSegundoProcConforme,
    segundoProcRetProprio,
    setSegundoProcRetProprio,
    segundoProcRetTerceiro,
    setSegundoProcRetTerceiro,
    segundoProcRefugo,
    setSegundoProcRefugo,
    segundoProcHoraInicio,
    segundoProcObservacao,
    setSegundoProcObservacao,
    segundoProcSearchOperacao,
    setSegundoProcSearchOperacao,
    showSegundoProcOperacaoDropdown,
    setShowSegundoProcOperacaoDropdown,
    showSegundoProcQualidade,
    setShowSegundoProcQualidade,
    isSavingSegundoProcesso,
    resetSegundoProcessoUi,
    checarSegundoProcessoAtivo,
    handleAbrirSegundoProcesso,
    handleConfirmarSenhaEIniciarSegundoProcesso,
    handleFinalizarSegundoProcesso,
    handleCancelarSegundoProcesso,
  };
}
