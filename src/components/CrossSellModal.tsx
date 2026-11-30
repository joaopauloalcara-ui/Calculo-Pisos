import React, { useEffect, useState } from 'react';
import { Check, Info, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/calculations';

export const CrossSellModal: React.FC = () => {
  const { crossSellState, closeCrossSell, approveCrossSellItems, setView } = useStore();
  const [selectedMap, setSelectedMap] = useState<Record<string, boolean>>({});
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});

  useEffect(() => {
    if (crossSellState.open) {
      const nextSelected: Record<string, boolean> = {};
      const nextQty: Record<string, number> = {};
      crossSellState.suggestions.forEach((s) => {
        // Pre-mark essentials visually for convenience, OR leave unchecked?
        // Prompt: "As sugestões não devem ser adicionadas automaticamente à compra. O vendedor deverá aprovar cada complemento."
        // Let's keep them ready to approve by clicking or checking, and default checked = false so nothing is added without deliberate approval!
        nextSelected[s.id] = false;
        nextQty[s.id] = s.suggestedQuantity;
      });
      setSelectedMap(nextSelected);
      setQtyMap(nextQty);
    }
  }, [crossSellState]);

  if (!crossSellState.open) return null;

  const toggleItem = (id: string) => {
    setSelectedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const approvedList = crossSellState.suggestions
    .filter((s) => selectedMap[s.id])
    .map((s) => ({
      suggestion: s,
      quantity: Math.max(1, qtyMap[s.id] || s.suggestedQuantity),
    }));

  const approvedTotal = approvedList.reduce(
    (sum, item) => sum + item.quantity * item.suggestion.product.price,
    0
  );

  const handleConfirm = () => {
    if (approvedList.length > 0) {
      approveCrossSellItems(approvedList);
    } else {
      closeCrossSell();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-xl border border-slate-200 shadow-xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">Venda Casada Inteligente · Aprovação do Vendedor</p>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Complementos recomendados para esta seleção
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Base: {crossSellState.sourceLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCrossSell}
            aria-label="Fechar sugestões"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4 overflow-y-auto space-y-3 flex-1">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <span>
              Nenhum item é adicionado automaticamente. Selecione e ajuste a quantidade de cada complemento que o cliente deseja aprovar.
            </span>
          </div>

          {crossSellState.suggestions.map((s) => {
            const isChecked = Boolean(selectedMap[s.id]);
            const qty = qtyMap[s.id] ?? s.suggestedQuantity;
            const lineTotal = qty * s.product.price;

            return (
              <div
                key={s.id}
                className={`p-4 rounded-xl border transition-colors ${
                  isChecked ? 'border-blue-700 bg-blue-50/40' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleItem(s.id)}
                    aria-label={`Aprovar ${s.product.name}`}
                    className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isChecked
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-white border-slate-300 text-transparent hover:border-blue-700'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleItem(s.id)}
                        className="text-left text-sm font-semibold text-slate-900 hover:text-blue-700"
                      >
                        {s.product.name}
                      </button>
                      <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                      <span className={s.priority === 'essencial' ? 'font-semibold text-amber-700' : 'text-slate-600'}>
                        {s.priority === 'essencial' ? 'Item essencial' : 'Complemento opcional'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{s.reason}</span>
                      {s.isEstimate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 font-medium">Estimativa aproximada</span>
                        </>
                      )}
                    </div>

                    <p className="mt-1 text-xs font-mono text-slate-500">{s.calculationNote}</p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-medium text-slate-600">Qtd ({s.product.saleUnit}):</label>
                        <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setQtyMap((prev) => ({ ...prev, [s.id]: Math.max(1, (prev[s.id] ?? qty) - 1) }))
                            }
                            className="px-2.5 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={qty}
                            onChange={(e) =>
                              setQtyMap((prev) => ({
                                ...prev,
                                [s.id]: Math.max(1, Number(e.target.value) || 1),
                              }))
                            }
                            className="w-14 text-center text-sm font-mono py-1 border-x border-slate-200 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setQtyMap((prev) => ({ ...prev, [s.id]: (prev[s.id] ?? qty) + 1 }))
                            }
                            className="px-2.5 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-xs text-slate-500 font-mono">
                          × {formatCurrency(s.product.price)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleItem(s.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isChecked
                            ? 'bg-blue-700 text-white'
                            : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        {isChecked ? 'Aprovado' : 'Aprovar item'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 sm:rounded-b-xl flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-700">
            <span className="font-semibold tabular-nums">{approvedList.length}</span> selecionado(s)
            {approvedList.length > 0 && (
              <span className="ml-2 font-mono font-bold text-slate-900">
                (+{formatCurrency(approvedTotal)})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={closeCrossSell}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
            >
              Recusar todos
            </button>
            <button
              type="button"
              onClick={() => {
                handleConfirm();
                if (approvedList.length > 0) setView('quote');
              }}
              disabled={approvedList.length === 0}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Aprovar e Ir ao Orçamento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
