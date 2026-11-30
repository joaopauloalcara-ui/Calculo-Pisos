import React, { useMemo, useState } from 'react';
import { Info, Plus, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/calculations';

const ACCESSORY_GROUPS = [
  'Todos',
  'Porta-toalha',
  'Papeleira',
  'Cabide',
  'Saboneteira',
  'Prateleira',
  'Kit de acessórios',
  'Ralo',
  'Torneira',
  'Válvula',
  'Sifão',
  'Engate flexível',
] as const;

export const BathroomAccessoriesList: React.FC = () => {
  const { products, activeDraft, addItemToQuote } = useStore();
  const [groupFilter, setGroupFilter] = useState<string>('Todos');
  const [search, setSearch] = useState('');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});

  const accessories = useMemo(() => {
    return products.filter((p) => {
      if (p.category !== 'Acessórios para banheiro') return false;
      if (groupFilter !== 'Todos' && p.specs.accessoryGroup !== groupFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, groupFilter, search]);

  const hasVanityInQuote = activeDraft.items.some(
    (i) => i.category === 'Gabinetes de banheiro' || i.category === 'Gabinetes de cozinha'
  );

  return (
    <div className="space-y-5">
      {hasVanityInQuote && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950">
          <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <span>
            Você já possui um gabinete ou pia no orçamento atual. Não esqueça de conferir <strong>Torneira</strong>, <strong>Válvula</strong>, <strong>Sifão</strong>, <strong>Engate flexível</strong> e o <strong>Kit de acessórios</strong>.
          </span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Acessórios e Metais para Banheiro</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Selecione os itens complementares com as quantidades desejadas para incluir no orçamento.
            </p>
          </div>
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar acessório ou marca..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ACCESSORY_GROUPS.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setGroupFilter(grp)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                groupFilter === grp
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {accessories.map((item) => {
            const qty = qtyMap[item.id] ?? 1;
            return (
              <div
                key={item.id}
                className="p-4 bg-white hover:bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono">{item.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.specs.accessoryGroup || 'Acessório'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.dimensionsLabel}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {formatCurrency(item.price)}
                  </span>

                  <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setQtyMap((prev) => ({ ...prev, [item.id]: Math.max(1, (prev[item.id] ?? 1) - 1) }))
                      }
                      className="px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={qty}
                      onChange={(e) =>
                        setQtyMap((prev) => ({ ...prev, [item.id]: Math.max(1, Number(e.target.value) || 1) }))
                      }
                      className="w-12 text-center text-sm font-mono py-1.5 border-x border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQtyMap((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 1) + 1 }))
                      }
                      className="px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => addItemToQuote(item, qty, undefined, { triggerCrossSell: false })}
                    className="px-3.5 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
