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
  { operacao_nome: 'Aperto do Flange', categoria_nome: 'Hidráulica', tipo_maquina: 'CNC' },
  { operacao_nome: 'Usinagem da Haste', categoria_nome: 'Atuadores', tipo_maquina: 'Usinagem' },
  { operacao_nome: 'Ajuste do Sensor', categoria_nome: 'DIVERSOS', tipo_maquina: 'Teste' },
  { operacao_nome: 'Montagem do Motor', categoria_nome: 'DIVERSOS', tipo_maquina: 'CNC' },
  { operacao_nome: 'Solda da Carcaça', categoria_nome: 'DIVERSOS', tipo_maquina: 'Solda' },
  { operacao_nome: 'Calibração de Válvula', categoria_nome: 'GERAL', tipo_maquina: 'Teste' },
  { operacao_nome: 'Montagem do Cabo', categoria_nome: 'DIVERSOS', tipo_maquina: 'Prensa' },
  { operacao_nome: 'Inspeção Mecânica', categoria_nome: 'DIVERSOS', tipo_maquina: 'CNC' },
];

describe('operacoesTree', () => {
  it('classifica subcategorias de DIVERSOS corretamente', () => {
    expect(classifyDiversosSubcategory('Montagem do Motor')).toBe('Motores');
    expect(classifyDiversosSubcategory('Usinagem do Corpo')).toBe('Blocos');
    expect(classifyDiversosSubcategory('Ajuste do Sensor')).toBe('Sensores');
    expect(classifyDiversosSubcategory('Montagem do Cabo')).toBe('Cabos');
    expect(classifyDiversosSubcategory('Solda do Terminal')).toBe('Terminais');
    expect(classifyDiversosSubcategory('Solda da Carcaça')).toBe('Painéis');
    expect(classifyDiversosSubcategory('Calibração de Válvula')).toBe('Válvulas');
    expect(classifyDiversosSubcategory('Operação Aleatória')).toBe('Outros');
  });

  it('gera caminhos de pasta e estrutura em árvore com ordenação ponderada', () => {
    expect(getOpFolderPath(SAMPLE_OPS[0])).toBe('Hidráulica');
    expect(getOpFolderPath(SAMPLE_OPS[2])).toBe('DIVERSOS > Sensores');

    const tree = buildOperacoesFolderTree(SAMPLE_OPS);
    expect(getRootCategories(tree)).toEqual(['Hidráulica', 'Atuadores', 'DIVERSOS']);

    const subs = getDiversosSubfolders(tree);
    expect(subs.indexOf('Válvulas')).toBeLessThan(subs.indexOf('Painéis'));
    expect(subs.indexOf('Painéis')).toBeLessThan(subs.indexOf('Sensores'));
    expect(subs[subs.length - 1]).toBe('Outros');
  });

  it('pesquisa operações ignorando acentos e filtrando por tipo de máquina no 2º processo', () => {
    const found = searchOperacoes(SAMPLE_OPS, 'aperto');
    expect(found).toHaveLength(1);
    expect(found[0].operacao_nome).toBe('Aperto do Flange');

    const filtered2nd = filterSegundoProcessoOps(SAMPLE_OPS, 'Usinagem', 'haste');
    expect(filtered2nd).toHaveLength(1);
    expect(filtered2nd[0].operacao_nome).toBe('Usinagem da Haste');
  });
});
