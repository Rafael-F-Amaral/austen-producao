import { CenarioAModal } from './scanner/CenarioAModal';
import { CenarioBModal } from './scanner/CenarioBModal';
import { ConfirmacaoQuantidadeModal } from './scanner/ConfirmacaoQuantidadeModal';
import { ConfirmDialogModal } from './scanner/ConfirmDialogModal';
import { CustomAlertModal } from './scanner/CustomAlertModal';
import { ScannerViewport } from './scanner/ScannerViewport';
import { SegundoProcessoSenhaModal } from './scanner/SegundoProcessoSenhaModal';
import { useScannerWorkflow } from './scanner/useScannerWorkflow';

export interface ScannerCaixasProps {
  pendingScanCode?: string;
  onClearPendingScanCode?: () => void;
  isOverlayMode?: boolean;
  onCloseOverlay?: () => void;
}

export default function ScannerCaixas({
  pendingScanCode,
  onClearPendingScanCode,
  isOverlayMode,
  onCloseOverlay,
}: ScannerCaixasProps = {}) {
  const w = useScannerWorkflow({
    pendingScanCode,
    onClearPendingScanCode,
    isOverlayMode,
    onCloseOverlay,
  });

  return (
    <>
      <ScannerViewport
        isOverlayMode={isOverlayMode}
        readerId={w.camera.readerId}
        cameraDisponivel={w.camera.cameraDisponivel}
        permissaoNegada={w.camera.permissaoNegada}
        isScanning={w.isScanning}
        manualCodeInput={w.manualCodeInput}
        isSearchingSessao={w.isSearchingSessao}
        onManualCodeChange={w.setManualCodeInput}
        onManualSubmit={w.simularCodigoManual}
        onRequestCameraPermission={w.camera.requestManualCameraPermission}
      />

      <CenarioAModal
        isOpen={w.showScenarioA}
        formMaquina={w.formMaquina}
        formTipoMaquina={w.formTipoMaquina}
        activeWindowA={w.activeWindowA}
        setActiveWindowA={w.setActiveWindowA}
        listaOperadoras={w.catalogs.listaOperadoras}
        operadoraSearchQuery={w.operadoraSearchQuery}
        setOperadoraSearchQuery={w.setOperadoraSearchQuery}
        formOperadora={w.formOperadora}
        setFormOperadora={w.setFormOperadora}
        formOperacao={w.formOperacao}
        setFormOperacao={w.setFormOperacao}
        operacaoSearchQuery={w.operacaoSearchQuery}
        setOperacaoSearchQuery={w.setOperacaoSearchQuery}
        folderPath={w.folderPath}
        setFolderPath={w.setFolderPath}
        folderTree={w.catalogs.folderTree}
        rootCategories={w.catalogs.rootCategories}
        diversosSubfolders={w.catalogs.diversosSubfolders}
        searchedOperations={w.catalogs.searchedOperations}
        formLote={w.formLote}
        setFormLote={w.setFormLote}
        formLado={w.formLado}
        setFormLado={w.setFormLado}
        formHoraInicio={w.formHoraInicio}
        setFormHoraInicio={w.setFormHoraInicio}
        formObservacao={w.formObservacao}
        setFormObservacao={w.setFormObservacao}
        setFormMateriaPrima={w.setFormMateriaPrima}
        setFormHoraExtra={w.setFormHoraExtra}
        isSaving={w.isSaving}
        showAlert={w.showAlert}
        setConfirmDialogAction={w.setConfirmDialogAction}
        onClose={() => w.retomarScanner()}
        onSubmit={() => void w.handleSalvarCenarioA()}
      />

      <CenarioBModal
        activeSession={w.activeSession}
        isSegundoProcessoAtivo={w.segundoProcesso.isSegundoProcessoAtivo}
        processoAbaAtiva={w.segundoProcesso.processoAbaAtiva}
        setProcessoAbaAtiva={w.segundoProcesso.setProcessoAbaAtiva}
        onAbrirSegundoProcesso={w.segundoProcesso.handleAbrirSegundoProcesso}
        segundoProcProps={{
          segundoProcHoraInicio: w.segundoProcesso.segundoProcHoraInicio,
          segundoProcOperacao: w.segundoProcesso.segundoProcOperacao,
          setSegundoProcOperacao: w.segundoProcesso.setSegundoProcOperacao,
          segundoProcSearchOperacao: w.segundoProcesso.segundoProcSearchOperacao,
          setSegundoProcSearchOperacao: w.segundoProcesso.setSegundoProcSearchOperacao,
          showSegundoProcOperacaoDropdown: w.segundoProcesso.showSegundoProcOperacaoDropdown,
          setShowSegundoProcOperacaoDropdown: w.segundoProcesso.setShowSegundoProcOperacaoDropdown,
          filteredSegundoProcOps: w.catalogs.filteredSegundoProcOps,
          segundoProcLote: w.segundoProcesso.segundoProcLote,
          setSegundoProcLote: w.segundoProcesso.setSegundoProcLote,
          segundoProcLado: w.segundoProcesso.segundoProcLado,
          setSegundoProcLado: w.segundoProcesso.setSegundoProcLado,
          segundoProcConforme: w.segundoProcesso.segundoProcConforme,
          setSegundoProcConforme: w.segundoProcesso.setSegundoProcConforme,
          showSegundoProcQualidade: w.segundoProcesso.showSegundoProcQualidade,
          setShowSegundoProcQualidade: w.segundoProcesso.setShowSegundoProcQualidade,
          segundoProcRetProprio: w.segundoProcesso.segundoProcRetProprio,
          setSegundoProcRetProprio: w.segundoProcesso.setSegundoProcRetProprio,
          segundoProcRetTerceiro: w.segundoProcesso.segundoProcRetTerceiro,
          setSegundoProcRetTerceiro: w.segundoProcesso.setSegundoProcRetTerceiro,
          segundoProcRefugo: w.segundoProcesso.segundoProcRefugo,
          setSegundoProcRefugo: w.segundoProcesso.setSegundoProcRefugo,
          isSavingSegundoProcesso: w.segundoProcesso.isSavingSegundoProcesso,
          onFinalizar: () => void w.segundoProcesso.handleFinalizarSegundoProcesso(),
          onCancelar: w.segundoProcesso.handleCancelarSegundoProcesso,
        }}
        showQualidadeForm={w.showQualidadeForm}
        setShowQualidadeForm={w.setShowQualidadeForm}
        showManutencaoForm={w.showManutencaoForm}
        setShowManutencaoForm={w.setShowManutencaoForm}
        manutencaoDesc={w.manutencaoDesc}
        setManutencaoDesc={w.setManutencaoDesc}
        qualidadeRefugo={w.qualidadeRefugo}
        setQualidadeRefugo={w.setQualidadeRefugo}
        prodConforme={w.prodConforme}
        setProdConforme={w.setProdConforme}
        retrabalhoProprio={w.retrabalhoProprio}
        setRetrabalhoProprio={w.setRetrabalhoProprio}
        retrabalhoTerceiro={w.retrabalhoTerceiro}
        setRetrabalhoTerceiro={w.setRetrabalhoTerceiro}
        refugo={w.refugo}
        setRefugo={w.setRefugo}
        cenarioBLote={w.cenarioBLote}
        setCenarioBLote={w.setCenarioBLote}
        cenarioBLado={w.cenarioBLado}
        setCenarioBLado={w.setCenarioBLado}
        cenarioBHorarioTermino={w.cenarioBHorarioTermino}
        setCenarioBHorarioTermino={w.setCenarioBHorarioTermino}
        cenarioBObservacao={w.cenarioBObservacao}
        setCenarioBObservacao={w.setCenarioBObservacao}
        showObservacaoInput={w.showObservacaoInput}
        setShowObservacaoInput={w.setShowObservacaoInput}
        activeWindow={w.activeWindow}
        setActiveWindow={w.setActiveWindow}
        isSaving={w.isSaving}
        onSalvarQualidade={() => void w.handleSalvarQualidade()}
        onConfirmarManutencao={() => void w.handleConfirmarManutencao()}
        onRevisarESalvar={() => void w.handleRevisarESalvarCenarioB()}
        onClose={() => w.retomarScanner()}
      />

      <SegundoProcessoSenhaModal
        isOpen={w.segundoProcesso.showModalSenhaSegundoProcesso}
        senhaInput={w.segundoProcesso.senhaInputSegundoProcesso}
        showSenha={w.segundoProcesso.showSenhaSegundoProcesso}
        senhaError={w.segundoProcesso.senhaErrorSegundoProcesso}
        isVerificando={w.segundoProcesso.isVerificandoSenhaSegundoProcesso}
        onSenhaChange={(val) => {
          w.segundoProcesso.setSenhaInputSegundoProcesso(val);
          w.segundoProcesso.setSenhaErrorSegundoProcesso(null);
        }}
        onToggleShowSenha={() =>
          w.segundoProcesso.setShowSenhaSegundoProcesso((prev) => !prev)
        }
        onConfirm={() => void w.segundoProcesso.handleConfirmarSenhaEIniciarSegundoProcesso()}
        onClose={() => w.segundoProcesso.setShowModalSenhaSegundoProcesso(false)}
      />

      <ConfirmacaoQuantidadeModal
        isOpen={w.showBConfirmationModal}
        activeSession={w.activeSession}
        prodConforme={w.prodConforme}
        retrabalhoProprio={w.retrabalhoProprio}
        retrabalhoTerceiro={w.retrabalhoTerceiro}
        refugo={w.refugo}
        cenarioBLote={w.cenarioBLote}
        cenarioBLado={w.cenarioBLado}
        cenarioBHorarioTermino={w.cenarioBHorarioTermino}
        cenarioBObservacao={w.cenarioBObservacao}
        isSaving={w.isSaving}
        onClose={() => w.setShowBConfirmationModal(false)}
        onAjustarQuantidades={() => {
          w.setShowBConfirmationModal(false);
          w.setActiveWindow('conforme');
        }}
        onSelectAction={(action) => w.setConfirmDialogAction(action)}
      />

      <ConfirmDialogModal
        confirmDialogAction={w.confirmDialogAction}
        isBusy={w.isSaving || w.segundoProcesso.isSavingSegundoProcesso}
        onCancel={() => {
          const onCancel = w.confirmDialogAction?.onCancel;
          w.setConfirmDialogAction(null);
          if (onCancel) {
            onCancel();
          } else if (!w.activeSession && !w.showScenarioA) {
            w.retomarScanner(false);
          }
        }}
        onConfirm={() => void w.handleConfirmarAcaoB()}
      />

      <CustomAlertModal
        customAlert={w.customAlert}
        onClose={() => {
          w.setCustomAlert(null);
          if (isOverlayMode && onCloseOverlay && !w.showScenarioA && !w.activeSession) {
            onCloseOverlay();
          }
        }}
      />
    </>
  );
}
