export interface MetricasProducao {
  totalContado: number;
  prodConforme: number;
  refugo: number;
  retrabalhoProprio: number;
  retrabalhoTerceiro: number;
  produtividade: number; // Porcentagem calculada estritamente sobre Prod. Conforme
}

export interface RegistroProducaoInput {
  motivo_ocorrencia?: string | null;
  producao_conforme?: number | null;
  quantidade?: number | null;
  refugo?: number | null;
  retrabalho_proprio?: number | null;
  retrabalho_terceiro?: number | null;
}

/**
 * Padrão Oficial Austen de Cálculo de Produção:
 * - Total Contado: Soma de todas as peças contadas.
 * - Prod. Conforme: Total Contado SUBTRAINDO refugo e retrabalho próprio.
 *   (Obs: Retrabalho de terceiros NÃO subtrai da produção da operadora/máquina).
 * - Produtividade (%): Calculada baseada no valor de Prod. Conforme em relação à meta (ex: 1200 pçs).
 */
export function calcularMetricasProducao(
  records: ReadonlyArray<RegistroProducaoInput>,
  metaPecas: number = 1200
): MetricasProducao {
  let somaConf = 0;
  let somaRefugo = 0;
  let somaRePr = 0;
  let somaReTe = 0;

  if (Array.isArray(records)) {
    records.forEach((r) => {
      if (r?.motivo_ocorrencia === 'MATERIA_PRIMA') return;

      const totalApontado = Number(
        r?.producao_conforme !== undefined && r?.producao_conforme !== null
          ? r.producao_conforme
          : (r?.quantidade || 0)
      );
      const ref = Number(r?.refugo || 0);
      const rePr = Number(r?.retrabalho_proprio || 0);
      const reTe = Number(r?.retrabalho_terceiro || 0);

      somaConf += totalApontado;
      somaRefugo += ref;
      somaRePr += rePr;
      somaReTe += reTe;
    });
  }

  const totalContado = Math.max(0, somaConf);
  const prodConforme = Math.max(0, totalContado - somaRePr - somaRefugo);
  const produtividade =
    metaPecas > 0 ? Math.min(100, Math.round((prodConforme / metaPecas) * 1000) / 10) : 0;

  return {
    totalContado,
    prodConforme,
    refugo: somaRefugo,
    retrabalhoProprio: somaRePr,
    retrabalhoTerceiro: somaReTe,
    produtividade,
  };
}
