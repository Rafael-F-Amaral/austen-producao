import { describe, expect, it } from 'vitest';
import {
  buildOperacoesFolderTree,
  classifyDiversosSubcategory,
  filterSegundoProcessoOps,
  getDiversosSubfolders,
  getOpFolderPath,
  getRootCategories,
  searchOperacoes,
} from '../../src/domain/operacoesTree';
import type { OperacaoItem } from '../../src/types/scanner';

const SAMPLE_OPS: OperacaoItem[] = [
  { operacao_nome: 'TORQUEAMENTO FLANGE VORTEX-M4', categoria_nome: 'MÓDULOS HIDRÁULICOS', tipo_maquina: 'CNC' },
  { operacao_nome: 'USINAGEM HASTE ATUADOR SOLARIS-H8', categoria_nome: 'ATUADORES LINEARES', tipo_maquina: 'USINAGEM' },
  { operacao_nome: 'CALIBRAÇÃO SENSOR INDUTIVO SOLARIS-H8', categoria_nome: 'DIVERSOS', tipo_maquina: 'TESTE HIDRÁULICO' },
  { operacao_nome: 'CONJUNTO SERVO KRONOS-V9', categoria_nome: 'DIVERSOS', tipo_maquina: 'CNC' },
  { operacao_nome: 'SOLDA CARCAÇA PAINEL CLP', categoria_nome: 'DIVERSOS', tipo_maquina: 'SOLDA LASER' },
  { operacao_nome: 'TESTE ESTANQUEIDADE VÁLVULA', categoria_nome: 'GERAL', tipo_maquina: 'TESTE HIDRÁULICO' },
  { operacao_nome: 'MONTAGEM CHICOTE BLINDADO', categoria_nome: 'DIVERSOS', tipo_maquina: 'PRENSA SERVO' },
  { operacao_nome: 'INSPEÇÃO MECÂNICA GENÉRICA', categoria_nome: 'DIVERSOS', tipo_maquina: 'CNC' },
];

describe('operacoesTree', () => {
  it('classifica subcategorias de DIVERSOS corretamente', () => {
    expect(classifyDiversosSubcategory('CONJUNTO SERVO KRONOS-V9')).toBe('CONJUNTOS SERVO');
    expect(classifyDiversosSubcategory('USINAGEM CORPO MANIFOLD')).toBe('MANIFOLDS VORTEX-M4');
    expect(classifyDiversosSubcategory('CALIBRAÇÃO SENSOR SOLARIS-H8')).toBe('SENSORES SOLARIS-H8');
    expect(classifyDiversosSubcategory('MONTAGEM CHICOTE BLINDADO')).toBe('CHICOTES APEX-S2');
    expect(classifyDiversosSubcategory('SUBCONJUNTO NIMBUS-P6')).toBe('SUBCONJUNTOS NIMBUS-P6');
    expect(classifyDiversosSubcategory('SOLDA CARCAÇA PAINEL')).toBe('PAINÉIS DE CONTROLE');
    expect(classifyDiversosSubcategory('TESTE ESTANQUEIDADE VÁLVULA')).toBe('VÁLVULAS PROPORCIONAIS');
    expect(classifyDiversosSubcategory('OPERACAO ALEATORIA')).toBe('OUTROS DIVERSOS');
  });

  it('gera caminhos de pasta e estrutura em árvore com ordenação ponderada', () => {
    expect(getOpFolderPath(SAMPLE_OPS[0])).toBe('MÓDULOS HIDRÁULICOS');
    expect(getOpFolderPath(SAMPLE_OPS[2])).toBe('DIVERSOS > SENSORES SOLARIS-H8');

    const tree = buildOperacoesFolderTree(SAMPLE_OPS);
    expect(getRootCategories(tree)).toEqual(['MÓDULOS HIDRÁULICOS', 'ATUADORES LINEARES', 'DIVERSOS']);

    const subs = getDiversosSubfolders(tree);
    expect(subs.indexOf('VÁLVULAS PROPORCIONAIS')).toBeLessThan(subs.indexOf('PAINÉIS DE CONTROLE'));
    expect(subs.indexOf('PAINÉIS DE CONTROLE')).toBeLessThan(subs.indexOf('SENSORES SOLARIS-H8'));
    expect(subs[subs.length - 1]).toBe('OUTROS DIVERSOS');
  });

  it('pesquisa operações ignorando acentos e filtrando por tipo de máquina no 2º processo', () => {
    const found = searchOperacoes(SAMPLE_OPS, 'torqueamento');
    expect(found).toHaveLength(1);
    expect(found[0].operacao_nome).toBe('TORQUEAMENTO FLANGE VORTEX-M4');

    const filtered2nd = filterSegundoProcessoOps(SAMPLE_OPS, 'USINAGEM', 'atuador');
    expect(filtered2nd).toHaveLength(1);
    expect(filtered2nd[0].operacao_nome).toBe('USINAGEM HASTE ATUADOR SOLARIS-H8');
  });
});
