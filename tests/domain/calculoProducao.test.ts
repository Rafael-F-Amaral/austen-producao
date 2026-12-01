import { describe, expect, it } from 'vitest';
import { calcularMetricasProducao } from '../../src/lib/calculoProducao';

describe('calcularMetricasProducao', () => {
  it('calcula totalContado, prodConforme e produtividade corretamente', () => {
    const res = calcularMetricasProducao(
      [
        { producao_conforme: 600, refugo: 20, retrabalho_proprio: 30, retrabalho_terceiro: 50 },
        { producao_conforme: 400, refugo: 10, retrabalho_proprio: 20, retrabalho_terceiro: 15 },
      ],
      1200
    );

    expect(res.totalContado).toBe(1000);
    expect(res.refugo).toBe(30);
    expect(res.retrabalhoProprio).toBe(50);
    expect(res.retrabalhoTerceiro).toBe(65);
    expect(res.prodConforme).toBe(920);
    expect(res.produtividade).toBe(76.7);
  });

  it('ignora registros de MATERIA_PRIMA no cálculo', () => {
    const res = calcularMetricasProducao([
      { motivo_ocorrencia: 'MATERIA_PRIMA', producao_conforme: 500, refugo: 10 },
      { motivo_ocorrencia: 'Produção Normal', producao_conforme: 300, refugo: 0 },
    ]);

    expect(res.totalContado).toBe(300);
    expect(res.prodConforme).toBe(300);
    expect(res.refugo).toBe(0);
  });

  it('não desconta retrabalho_terceiro de prodConforme', () => {
    const res = calcularMetricasProducao([
      { producao_conforme: 500, retrabalho_terceiro: 200, retrabalho_proprio: 0, refugo: 0 },
    ]);

    expect(res.prodConforme).toBe(500);
    expect(res.retrabalhoTerceiro).toBe(200);
  });

  it('limita prodConforme mínimo a 0 e produtividade máxima a 100%', () => {
    const resZero = calcularMetricasProducao([
      { producao_conforme: 10, refugo: 50, retrabalho_proprio: 20 },
    ]);
    expect(resZero.prodConforme).toBe(0);
    expect(resZero.produtividade).toBe(0);

    const resCap = calcularMetricasProducao([{ producao_conforme: 2000 }], 1200);
    expect(resCap.produtividade).toBe(100);
  });

  it('usa fallback de quantidade quando producao_conforme é undefined e lida com meta 0', () => {
    const res = calcularMetricasProducao([{ quantidade: 150 }], 0);
    expect(res.totalContado).toBe(150);
    expect(res.prodConforme).toBe(150);
    expect(res.produtividade).toBe(0);
  });
});
