export type AlertType = 'success' | 'warning' | 'error' | 'info';

export type LadoProducao = 'Esquerdo' | 'Direito' | 'Único' | '';

export interface CustomAlertState {
  show: boolean;
  type: AlertType;
  message: string;
  title?: string;
}

export interface ConfirmDialogAction {
  action?: 'salvar' | 'mudar_processo' | 'encerrar_maquina' | 'custom';
  title: string;
  message: string;
  subMessage?: string;
  confirmLabel: string;
  cancelLabel?: string;
  btnColor: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

export type CenarioAWindow = 'operadora' | 'operacao' | 'lote' | 'materia' | 'extras' | 'resumo';
export type CenarioBWindow = 'conforme' | 'retProprio' | 'retTerceiro' | 'refugo' | 'final';

export interface OperacaoItem {
  operacao_nome: string;
  categoria_nome: string;
  tipo_maquina: string;
}

export interface OperacoesFolderTree {
  [rootCat: string]: {
    isFolderGroup: boolean;
    subfolders?: { [subCat: string]: OperacaoItem[] };
    operations?: OperacaoItem[];
  };
}

export interface ContagemRecenteInfo {
  recente: boolean;
  segundos: number;
  horarioTermino?: string;
}

export interface PausasConcedidasHoje {
  cafeManha?: boolean;
  almoco?: boolean;
  cafeTarde?: boolean;
}
