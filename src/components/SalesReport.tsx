import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatNumber } from '../utils/calculations';

export const SalesReport: React.FC = () => {
  const { quotes } = useStore();

  const stats = useMemo(() => {
    const completed = quotes.filter((q) => q.status === 'Venda Concluída');
    const openQuotes = quotes.filter((q) => q.status === 'Orçamento');
    const totalRevenue = completed.reduce((acc, q) => acc + q.total, 0);
    const avgTicket = completed.length > 0 ? totalRevenue / completed.length : 0;
    const conversionRate =
      completed.length + openQuotes.length > 0
        ? (completed.length / (completed.length + openQuotes.length)) * 100
        : 0;

    let crossSellRevenue = 0;
    const byCategory = new Map<string, { revenue: number; itemsCount: number }>();
    const bySalesperson = new Map<string, { salesCount: number; revenue: number }>();

    completed.forEach((q) => {
      const sp = q.customer.salesperson || 'Vendedor Balcão';
      const curSp = bySalesperson.get(sp) || { salesCount: 0, revenue: 0 };
      bySalesperson.set(sp, {
        salesCount: curSp.salesCount + 1,
        revenue: curSp.revenue + q.total,
      });

      q.items.forEach((item) => {
        if (item.isCrossSell) {
          crossSellRevenue += item.totalPrice;
        }
        const curCat = byCategory.get(item.category) || { revenue: 0, itemsCount: 0 };
        byCategory.set(item.category, {
          revenue: curCat.revenue + item.totalPrice,
          itemsCount: curCat.itemsCount + 1,
        });
      });
    });

    const categoryRows = Array.from(byCategory.entries())
      .map(([category, data]) => ({
        category,
        ...data,
        share: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const salespersonRows = Array.from(bySalesperson.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue);

    return {
      completed,
      openQuotes,
      totalRevenue,
      avgTicket,
      conversionRate,
      crossSellRevenue,
      crossSellShare: totalRevenue > 0 ? (crossSellRevenue / totalRevenue) * 100 : 0,
      categoryRows,
      salespersonRows,
    };
  }, [quotes]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Relatório de Vendas e Ticket Médio</h1>
        <p className="text-sm text-slate-600 mt-1">
          Acompanhamento de faturamento concluído, participação da venda casada e desempenho por categoria e vendedor.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500 block">Faturamento concluído</span>
          <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1 block">
            {formatCurrency(stats.totalRevenue)}
          </span>
          <span className="text-xs text-slate-600 mt-1 block tabular-nums">
            {stats.completed.length} venda(s) · {stats.openQuotes.length} orçamento(s) aberto(s)
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500 block">Ticket médio</span>
          <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1 block">
            {formatCurrency(stats.avgTicket)}
          </span>
          <span className="text-xs text-slate-600 mt-1 block">Por pedido finalizado</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500 block">Receita de venda casada</span>
          <span className="text-2xl font-mono font-bold text-blue-700 tabular-nums mt-1 block">
            {formatCurrency(stats.crossSellRevenue)}
          </span>
          <span className="text-xs text-slate-600 mt-1 block tabular-nums">
            {formatNumber(stats.crossSellShare, 1)}% do faturamento total
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500 block">Taxa de conversão</span>
          <span className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-1 block">
            {formatNumber(stats.conversionRate, 1)}%
          </span>
          <span className="text-xs text-slate-600 mt-1 block">Orçamentos convertidos em venda</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Vendas por Categoria</h2>
          {stats.categoryRows.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhuma venda concluída registrada ainda.</p>
          ) : (
            <div className="space-y-3">
              {stats.categoryRows.map((row) => (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-slate-800">{row.category}</span>
                    <span className="font-mono text-slate-900 font-bold tabular-nums">
                      {formatCurrency(row.revenue)} ({formatNumber(row.share, 1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${Math.min(100, row.share)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Salesperson Breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Desempenho por Vendedor</h2>
          {stats.salespersonRows.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhuma venda concluída registrada ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2">Vendedor</th>
                    <th className="py-2 text-right">Vendas</th>
                    <th className="py-2 text-right">Faturamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {stats.salespersonRows.map((sp) => (
                    <tr key={sp.name}>
                      <td className="py-2.5 font-semibold text-slate-900">{sp.name}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums">{sp.salesCount}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">
                        {formatCurrency(sp.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
