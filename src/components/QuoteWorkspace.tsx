import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  FilePlus2,
  Plus,
  Printer,
  Save,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { detectMissingQuoteItems, formatCurrency } from '../utils/calculations';

export const QuoteWorkspace: React.FC = () => {
  const {
    activeDraft,
    products,
    updateCustomer,
    updateQuoteItem,
    removeQuoteItem,
    addItemToQuote,
    saveCurrentQuote,
    startNewQuote,
    setView,
  } = useStore();

  const [quickAddProductId, setQuickAddProductId] = useState<string>(products[0]?.id || '');
  const [quickAddQty, setQuickAddQty] = useState<string>('1');

  const subtotal = useMemo(
    () => activeDraft.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0),
    [activeDraft.items]
  );
  const total = useMemo(
    () => activeDraft.items.reduce((sum, i) => sum + i.totalPrice, 0),
    [activeDraft.items]
  );
  const totalDiscount = Math.max(0, subtotal - total);

  const missingWarnings = useMemo(
    () => detectMissingQuoteItems(activeDraft.items, products),
    [activeDraft.items, products]
  );

  const handleQuickAdd = () => {
    const prod = products.find((p) => p.id === quickAddProductId);
    if (!prod) return;
    const qty = Math.max(1, Number(quickAddQty) || 1);
    addItemToQuote(prod, qty, undefined, { triggerCrossSell: true, crossSellCtx: { units: qty } });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-blue-700">{activeDraft.quoteNumber}</div>
          <h1 className="text-2xl font-bold text-slate-900">Controle Comercial e Orçamento</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startNewQuote}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <FilePlus2 className="w-4 h-4" />
            Novo Orçamento
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={activeDraft.items.length === 0}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
          <button
            type="button"
            disabled={activeDraft.items.length === 0}
            onClick={() => saveCurrentQuote('Orçamento')}
            className="px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-200 rounded-lg hover:bg-slate-300 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Salvar Orçamento
          </button>
          <button
            type="button"
            disabled={activeDraft.items.length === 0}
            onClick={() => {
              saveCurrentQuote('Venda Concluída');
              setView('history');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4" />
            Finalizar Venda
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block border-b border-slate-300 pb-4 mb-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-xl font-bold">Acabamento Inteligente — Orçamento Comercial</h1>
          <span className="font-mono text-sm">{activeDraft.quoteNumber}</span>
        </div>
      </div>

      {/* Customer & Salesperson Details */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Dados do Cliente e Atendimento</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do cliente</label>
            <input
              type="text"
              value={activeDraft.customer.name}
              onChange={(e) => updateCustomer({ name: e.target.value })}
              placeholder="Nome completo ou construtora"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Telefone</label>
            <input
              type="tel"
              value={activeDraft.customer.phone}
              onChange={(e) => updateCustomer({ phone: e.target.value })}
              placeholder="(00) 00000-0000"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vendedor responsável</label>
            <input
              type="text"
              value={activeDraft.customer.salesperson}
              onChange={(e) => updateCustomer({ salesperson: e.target.value })}
              placeholder="Nome do vendedor"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Data</label>
            <input
              type="date"
              value={activeDraft.customer.date}
              onChange={(e) => updateCustomer({ date: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Observações</label>
          <textarea
            rows={2}
            value={activeDraft.customer.notes}
            onChange={(e) => updateCustomer({ notes: e.target.value })}
            placeholder="Prazo de entrega, referência da obra, condições de pagamento..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
      </section>

      {/* Missing Materials Intelligence */}
      {missingWarnings.length > 0 && (
        <section className="no-print bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            Verificação de materiais que podem estar faltando
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs text-amber-900">
            {missingWarnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Quick Product Add Bar */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Adicionar produto avulso do catálogo
          </label>
          <select
            value={quickAddProductId}
            onChange={(e) => setQuickAddProductId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.code}] {p.name} ({formatCurrency(p.price)}/{p.saleUnit})
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-24">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Qtd</label>
          <input
            type="number"
            min="1"
            value={quickAddQty}
            onChange={(e) => setQuickAddQty(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
          />
        </div>
        <button
          type="button"
          onClick={handleQuickAdd}
          className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Incluir Item
        </button>
      </section>

      {/* Items Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {activeDraft.items.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">Nenhum item no orçamento atual</p>
            <p className="text-sm text-slate-600">
              Use as calculadoras inteligentes para dimensionar pisos, argamassa, niveladores ou selecione produtos acima.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setView('floors')}
                className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800"
              >
                Ir para Calculadora de Pisos
              </button>
              <button
                type="button"
                onClick={() => setView('complements')}
                className="px-4 py-2 bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-200"
              >
                Ver Complementos e Gabinetes
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Produto / Memória</th>
                  <th className="py-3 px-3">Categoria</th>
                  <th className="py-3 px-3 text-right">Qtd</th>
                  <th className="py-3 px-3">Unid.</th>
                  <th className="py-3 px-3 text-right">Preço Unit. (R$)</th>
                  <th className="py-3 px-3 text-right">Desc. (%)</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="no-print py-3 px-3 text-center">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {activeDraft.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900">{item.productName}</div>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">
                        {item.productCode}
                        {item.isCrossSell ? ' · Venda casada' : ''}
                      </div>
                      {item.calculationSummary && (
                        <div className="text-xs text-slate-600 mt-1">{item.calculationSummary}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">{item.category}</td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min="0.1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuoteItem(item.id, { quantity: parseFloat(e.target.value) || 1 })
                        }
                        className="w-20 px-2 py-1 text-right font-mono text-sm border border-slate-300 rounded-md"
                      />
                    </td>
                    <td className="py-3 px-3 text-xs font-mono text-slate-600">{item.saleUnit}</td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateQuoteItem(item.id, { unitPrice: parseFloat(e.target.value) || 0 })
                        }
                        className="w-24 px-2 py-1 text-right font-mono text-sm border border-slate-300 rounded-md"
                      />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={item.discountPercent}
                        onChange={(e) =>
                          updateQuoteItem(item.id, { discountPercent: parseFloat(e.target.value) || 0 })
                        }
                        className="w-16 px-2 py-1 text-right font-mono text-sm border border-slate-300 rounded-md"
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.totalPrice)}
                    </td>
                    <td className="no-print py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeQuoteItem(item.id)}
                        aria-label={`Remover ${item.productName}`}
                        className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Totals Footer */}
        {activeDraft.items.length > 0 && (
          <div className="bg-slate-50 border-t border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-600 tabular-nums">
              {activeDraft.items.length} produto(s) no orçamento · Valores editáveis diretamente na tabela
            </div>
            <div className="flex flex-wrap items-baseline gap-6 justify-end">
              <div>
                <span className="text-xs text-slate-500 block">Subtotal bruto</span>
                <span className="text-sm font-mono font-semibold text-slate-700 tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Descontos</span>
                <span className="text-sm font-mono font-semibold text-emerald-700 tabular-nums">
                  -{formatCurrency(totalDiscount)}
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-600 block">Valor total do orçamento</span>
                <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
