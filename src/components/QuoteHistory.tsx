import React, { useMemo, useState } from 'react';
import { CheckCircle2, Copy, FolderOpen, Search, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { QuoteStatus } from '../types';
import { formatCurrency } from '../utils/calculations';

export const QuoteHistory: React.FC = () => {
  const { quotes, loadQuoteIntoDraft, duplicateQuote, updateQuoteStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<'Todos' | QuoteStatus>('Todos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return quotes.filter((q) => {
      if (statusFilter !== 'Todos' && q.status !== statusFilter) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        return (
          q.number.toLowerCase().includes(s) ||
          q.customer.name.toLowerCase().includes(s) ||
          q.customer.salesperson.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [quotes, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Histórico de Orçamentos</h1>
        <p className="text-sm text-slate-600 mt-1">
          Consulte orçamentos salvos, reabra para ajustar quantidades, duplique ou conclua a venda.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por número, cliente ou vendedor..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(['Todos', 'Orçamento', 'Venda Concluída', 'Cancelado'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Nenhum orçamento encontrado para os filtros aplicados.
          </div>
        ) : (
          filtered.map((q) => (
            <div
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900">{q.number}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      q.status === 'Venda Concluída'
                        ? 'text-emerald-700'
                        : q.status === 'Cancelado'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {q.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-500">{q.customer.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600">Vendedor: {q.customer.salesperson}</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 truncate">{q.customer.name}</h3>

                <p className="text-xs text-slate-600">
                  {q.items.length} produto(s):{' '}
                  {q.items
                    .slice(0, 3)
                    .map((i) => `${i.quantity} ${i.saleUnit} ${i.productName.split(' ').slice(0, 3).join(' ')}`)
                    .join(', ')}
                  {q.items.length > 3 ? ` e +${q.items.length - 3}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
                <div className="text-left lg:text-right">
                  <div className="text-xs text-slate-500">Valor total</div>
                  <div className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                    {formatCurrency(q.total)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadQuoteIntoDraft(q)}
                    className="px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 inline-flex items-center gap-1"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateQuote(q)}
                    className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicar
                  </button>
                  {q.status === 'Orçamento' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateQuoteStatus(q.id, 'Venda Concluída')}
                        className="px-3 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Concluir Venda
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQuoteStatus(q.id, 'Cancelado')}
                        className="px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
