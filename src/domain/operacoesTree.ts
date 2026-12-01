import { matchSemAcento } from '../lib/stringUtils';
import type { OperacaoItem, OperacoesFolderTree } from '../types/scanner';

export function classifyDiversosSubcategory(opNome: string): string {
  const norm = opNome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (norm.includes('motor') || norm.includes('servo')) return 'Motores';
  if (norm.includes('bloco') || norm.includes('corpo')) return 'Blocos';
  if (norm.includes('sensor')) return 'Sensores';
  if (norm.includes('cabo') || norm.includes('chicote')) return 'Cabos';
  if (norm.includes('terminal') || norm.includes('subconjunto')) return 'Terminais';

  if (
    norm.includes('painel') ||
    norm.includes('carcaca') ||
    norm.includes('conector') ||
    norm.includes('clp')
  ) {
    return 'Painéis';
  }

  if (
    norm.includes('valvula') ||
    norm.includes('proporcional') ||
    norm.includes('solenoide') ||
    norm.includes('estanqueidade') ||
    norm.includes('calibracao')
  ) {
    return 'Válvulas';
  }

  return 'Outros';
}

function resolveDiversosSubfolderName(op: OperacaoItem): string {
  const rawCat = (op.categoria_nome || 'DIVERSOS').trim();
  const normCat = rawCat.toUpperCase();
  let sub = rawCat;

  if (normCat.includes('TERMINA') || normCat.includes('SUBCONJUNTO')) {
    sub = 'Terminais';
  } else if (normCat.includes('SENSOR')) {
    sub = 'Sensores';
  } else if (normCat.includes('CABO') || normCat.includes('CHICOTE')) {
    sub = 'Cabos';
  } else if (normCat.includes('MOTOR') || normCat.includes('SERVO')) {
    sub = 'Motores';
  } else if (normCat.includes('BLOCO') || normCat.includes('MANIFOLD')) {
    sub = 'Blocos';
  } else if (normCat.includes('PAINEL') || normCat.includes('PAINÉIS')) {
    sub = 'Painéis';
  } else if (normCat.includes('VALVULA') || normCat.includes('VÁLVULA')) {
    sub = 'Válvulas';
  } else if (normCat === 'DIVERSOS' || normCat === 'GERAL') {
    sub = classifyDiversosSubcategory(op.operacao_nome);
  }

  return sub;
}

export function getOpFolderPath(op: OperacaoItem): string {
  const normCat = (op.categoria_nome || 'DIVERSOS').trim().toUpperCase();

  if (normCat === 'HIDRÁULICA' || normCat === 'HIDRAULICA') {
    return 'Hidráulica';
  }
  if (normCat === 'ATUADORES') {
    return 'Atuadores';
  }

  const sub = resolveDiversosSubfolderName(op);
  return `DIVERSOS > ${sub}`;
}

export function buildOperacoesFolderTree(
  operations: ReadonlyArray<OperacaoItem>
): OperacoesFolderTree {
  const tree: OperacoesFolderTree = {
    Hidráulica: { isFolderGroup: false, operations: [] },
    Atuadores: { isFolderGroup: false, operations: [] },
    DIVERSOS: { isFolderGroup: true, subfolders: {} },
  };

  operations.forEach((op) => {
    const normCat = (op.categoria_nome || 'DIVERSOS').trim().toUpperCase();

    if (normCat === 'HIDRÁULICA' || normCat === 'HIDRAULICA') {
      tree['Hidráulica'].operations!.push(op);
    } else if (normCat === 'ATUADORES') {
      tree['Atuadores'].operations!.push(op);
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
  return ['Hidráulica', 'Atuadores', 'DIVERSOS'].filter((cat) => {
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
    if (c === 'Válvulas') return 1;
    if (c === 'Painéis') return 2;
    if (c === 'Motores') return 3;
    if (c === 'Blocos') return 4;
    if (c === 'Sensores') return 5;
    if (c === 'Cabos') return 6;
    if (c === 'Terminais') return 7;
    if (c === 'Outros') return 99;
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
