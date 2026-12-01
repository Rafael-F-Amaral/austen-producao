import { matchSemAcento } from '../lib/stringUtils';
import type { OperacaoItem, OperacoesFolderTree } from '../types/scanner';

export function classifyDiversosSubcategory(opNome: string): string {
  const norm = opNome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (norm.includes('conjunto servo') || norm.includes('kronos')) return 'CONJUNTOS SERVO';
  if (norm.includes('manifold') || norm.includes('bloco')) return 'MANIFOLDS VORTEX-M4';
  if (norm.includes('sensor') || norm.includes('solaris')) return 'SENSORES SOLARIS-H8';
  if (norm.includes('chicote') || norm.includes('cabo')) return 'CHICOTES APEX-S2';
  if (norm.includes('subconjunto') || norm.includes('nimbus') || norm.includes('terminal')) {
    return 'SUBCONJUNTOS NIMBUS-P6';
  }

  if (
    norm.includes('painel') ||
    norm.includes('carcaca') ||
    norm.includes('conector') ||
    norm.includes('clp')
  ) {
    return 'PAINÉIS DE CONTROLE';
  }

  if (
    norm.includes('valvula') ||
    norm.includes('proporcional') ||
    norm.includes('solenoide') ||
    norm.includes('estanqueidade') ||
    norm.includes('calibracao')
  ) {
    return 'VÁLVULAS PROPORCIONAIS';
  }

  return 'OUTROS DIVERSOS';
}

function resolveDiversosSubfolderName(op: OperacaoItem): string {
  const rawCat = (op.categoria_nome || 'DIVERSOS').trim();
  const normCat = rawCat.toUpperCase();
  let sub = normCat;

  if (normCat.includes('SUBCONJUNTO')) {
    sub = 'SUBCONJUNTOS NIMBUS-P6';
  } else if (normCat.includes('SENSOR')) {
    sub = 'SENSORES SOLARIS-H8';
  } else if (normCat.includes('CHICOTE')) {
    sub = 'CHICOTES APEX-S2';
  } else if (normCat.includes('CONJUNTO SERVO')) {
    sub = 'CONJUNTOS SERVO';
  } else if (normCat.includes('MANIFOLD')) {
    sub = 'MANIFOLDS VORTEX-M4';
  } else if (normCat.includes('PAINEL') || normCat.includes('PAINÉIS')) {
    sub = 'PAINÉIS DE CONTROLE';
  } else if (normCat.includes('VALVULA') || normCat.includes('VÁLVULA')) {
    sub = 'VÁLVULAS PROPORCIONAIS';
  } else if (normCat === 'DIVERSOS' || normCat === 'GERAL') {
    sub = classifyDiversosSubcategory(op.operacao_nome);
  }

  return sub.replace('VALVULAS', 'VÁLVULAS').replace('PAINEIS', 'PAINÉIS');
}

export function getOpFolderPath(op: OperacaoItem): string {
  const normCat = (op.categoria_nome || 'DIVERSOS').trim().toUpperCase();

  if (normCat === 'MÓDULOS HIDRÁULICOS' || normCat === 'MODULOS HIDRAULICOS') {
    return 'MÓDULOS HIDRÁULICOS';
  }
  if (normCat === 'ATUADORES LINEARES') {
    return 'ATUADORES LINEARES';
  }

  const sub = resolveDiversosSubfolderName(op);
  return `DIVERSOS > ${sub}`;
}

export function buildOperacoesFolderTree(
  operations: ReadonlyArray<OperacaoItem>
): OperacoesFolderTree {
  const tree: OperacoesFolderTree = {
    'MÓDULOS HIDRÁULICOS': { isFolderGroup: false, operations: [] },
    'ATUADORES LINEARES': { isFolderGroup: false, operations: [] },
    DIVERSOS: { isFolderGroup: true, subfolders: {} },
  };

  operations.forEach((op) => {
    const normCat = (op.categoria_nome || 'DIVERSOS').trim().toUpperCase();

    if (normCat === 'MÓDULOS HIDRÁULICOS' || normCat === 'MODULOS HIDRAULICOS') {
      tree['MÓDULOS HIDRÁULICOS'].operations!.push(op);
    } else if (normCat === 'ATUADORES LINEARES') {
      tree['ATUADORES LINEARES'].operations!.push(op);
    } else {
      const sub = resolveDiversosSubfolderName(op);
      if (!tree.DIVERSOS.subfolders![sub]) {
        tree.DIVERSOS.subfolders![sub] = [];
      }
      tree.DIVERSOS.subfolders![sub].push(op);
    }
  });

  return tree;
}

export function getRootCategories(folderTree: OperacoesFolderTree): string[] {
  return ['MÓDULOS HIDRÁULICOS', 'ATUADORES LINEARES', 'DIVERSOS'].filter((cat) => {
    if (cat === 'DIVERSOS') {
      const subMap = folderTree.DIVERSOS?.subfolders || {};
      return Object.values(subMap).some((arr) => arr.length > 0);
    }
    return (folderTree[cat]?.operations?.length || 0) > 0;
  });
}

export function getDiversosSubfolders(folderTree: OperacoesFolderTree): string[] {
  const subMap = folderTree.DIVERSOS?.subfolders || {};
  const list = Object.keys(subMap).filter((k) => subMap[k].length > 0);
  const getWeight = (c: string): number => {
    if (c === 'VÁLVULAS PROPORCIONAIS') return 1;
    if (c === 'PAINÉIS DE CONTROLE') return 2;
    if (c === 'CONJUNTOS SERVO') return 3;
    if (c === 'MANIFOLDS VORTEX-M4') return 4;
    if (c === 'SENSORES SOLARIS-H8') return 5;
    if (c === 'CHICOTES APEX-S2') return 6;
    if (c === 'SUBCONJUNTOS NIMBUS-P6') return 7;
    if (c === 'OUTROS DIVERSOS') return 99;
    return 10;
  };
  return list.sort((a, b) => getWeight(a) - getWeight(b) || a.localeCompare(b));
}

export function searchOperacoes(
  operations: ReadonlyArray<OperacaoItem>,
  query: string
): OperacaoItem[] {
  if (!query.trim()) return [];
  const q = query.trim();
  return operations.filter(
    (op) =>
      matchSemAcento(op.operacao_nome, q) ||
      (op.categoria_nome && matchSemAcento(op.categoria_nome, q)) ||
      matchSemAcento(getOpFolderPath(op), q)
  );
}

export function filterSegundoProcessoOps(
  operations: ReadonlyArray<OperacaoItem>,
  tipoMaquina?: string | null,
  query: string = ''
): OperacaoItem[] {
  let list = [...operations];
  if (tipoMaquina) {
    const maqTipo = tipoMaquina.trim().toUpperCase();
    const comp = list.filter((o) => o.tipo_maquina === maqTipo);
    if (comp.length > 0) list = comp;
  }
  if (!query.trim()) return list.slice(0, 30);
  const q = query.toLowerCase().trim();
  return list.filter((o) => matchSemAcento(o.operacao_nome, q)).slice(0, 40);
}
