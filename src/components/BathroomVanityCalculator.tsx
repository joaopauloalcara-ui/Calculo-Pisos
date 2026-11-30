import React, { useMemo, useState } from 'react';
import { Check, Plus, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { filterCompatibleBathroomVanities, formatCurrency } from '../utils/calculations';

export const BathroomVanityCalculator: React.FC = () => {
  const { products, addItemToQuote } = useStore();

  const [availWidthCm, setAvailWidthCm] = useState<string>('90');
  const [availDepthCm, setAvailDepthCm] = useState<string>('50');
  const [basinType, setBasinType] = useState<'Todos' | 'Apoio' | 'Embutir' | 'Sobrepor' | 'Esculpida'>('Todos');
  const [installationType, setInstallationType] = useState<'Todos' | 'Suspenso' | 'Com pés'>('Todos');

  const compatible = useMemo(
    () =>
      filterCompatibleBathroomVanities(products, {
        availWidthCm: parseFloat(availWidthCm) || 0,
        availDepthCm: parseFloat(availDepthCm) || 0,
        basinType,
        installationType,
      }),
    [products, availWidthCm, availDepthCm, basinType, installationType]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Gabinetes de Banheiro</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Filtra por espaço disponível, tipo de cuba e instalação (suspenso ou com pés), sugerindo espelho, torneira e acessórios.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Largura do espaço (cm)</label>
            <input
              type="number"
              value={availWidthCm}
              onChange={(e) => setAvailWidthCm(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Profundidade máx. (cm)</label>
            <input
              type="number"
              value={availDepthCm}
              onChange={(e) => setAvailDepthCm(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de cuba</label>
          <select
            value={basinType}
            onChange={(e) => setBasinType(e.target.value as typeof basinType)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Todos">Todos os tipos</option>
            <option value="Apoio">Cuba de Apoio</option>
            <option value="Embutir">Cuba de Embutir</option>
            <option value="Sobrepor">Cuba de Sobrepor</option>
            <option value="Esculpida">Cuba Esculpida</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tipo de instalação</label>
          <div className="grid grid-cols-3 gap-2">
            {(['Todos', 'Suspenso', 'Com pés'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setInstallationType(opt)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                  installationType === opt
                    ? 'border-blue-700 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-base font-bold text-slate-900">
            Opções compatíveis ({compatible.length})
          </h3>
          <span className="text-xs text-slate-500">
            Espaço: {availWidthCm} × {availDepthCm} cm
          </span>
        </div>

        {compatible.length === 0 ? (
          <div className="p-6 text-center rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <ShieldAlert className="w-7 h-7 text-amber-700 mx-auto" />
            <p className="text-sm font-semibold text-slate-900">
              Nenhum gabinete de banheiro compatível com os filtros atuais
            </p>
            <p className="text-xs text-slate-600">
              Ajuste a largura/profundidade ou o tipo de cuba para visualizar modelos compatíveis.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {compatible.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-blue-700 transition-colors space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                    <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
                      <span>{item.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{item.dimensionsLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.specs.installationType}</span>
                      <span aria-hidden="true">·</span>
                      <span>Cuba {item.specs.basinType}</span>
                    </div>
                  </div>
                  <div className="text-base font-mono font-bold text-slate-900 tabular-nums">
                    {formatCurrency(item.price)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className={item.specs.includesBasin ? 'text-emerald-700 font-medium flex items-center gap-1' : 'text-amber-700 font-medium'}>
                    {item.specs.includesBasin ? <Check className="w-3.5 h-3.5" /> : null}
                    {item.specs.includesBasin ? 'Cuba inclusa' : 'Sem cuba (vender separadamente)'}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">|</span>
                  <span className={item.specs.includesMirror ? 'text-emerald-700 font-medium flex items-center gap-1' : 'text-slate-600'}>
                    {item.specs.includesMirror ? <Check className="w-3.5 h-3.5" /> : null}
                    {item.specs.includesMirror ? 'Espelho incluso' : 'Espelho não incluso (sugerido na venda casada)'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addItemToQuote(
                      item,
                      1,
                      `Banheiro ${availWidthCm}×${availDepthCm} cm · ${item.specs.installationType}`,
                      { triggerCrossSell: true, crossSellCtx: { units: 1 } }
                    )
                  }
                  className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar e Sugerir Espelho, Torneira e Acessórios
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
