import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Plus, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { evaluateKitchenCompatibility, formatCurrency } from '../utils/calculations';

export const KitchenCabinetCalculator: React.FC = () => {
  const { products, addItemToQuote } = useStore();

  const [availWidthCm, setAvailWidthCm] = useState<string>('130');
  const [availDepthCm, setAvailDepthCm] = useState<string>('55');
  const [availHeightCm, setAvailHeightCm] = useState<string>('90');
  const [installationType, setInstallationType] = useState<'Todos' | 'Com pés' | 'Suspenso'>('Todos');
  const [units, setUnits] = useState<string>('1');
  const [frontClearanceCm, setFrontClearanceCm] = useState<string>('100');
  const [waterOutletPosition, setWaterOutletPosition] = useState<'Parede padrão' | 'Piso' | 'Lateral'>(
    'Parede padrão'
  );
  const [drainPosition, setDrainPosition] = useState<'Parede padrão' | 'Piso'>('Parede padrão');

  const compatibleCabinets = useMemo(
    () =>
      evaluateKitchenCompatibility(products, {
        availWidthCm: parseFloat(availWidthCm) || 0,
        availDepthCm: parseFloat(availDepthCm) || 0,
        availHeightCm: parseFloat(availHeightCm) || 0,
        installationType,
        units: Math.max(1, parseInt(units, 10) || 1),
        frontClearanceCm: parseFloat(frontClearanceCm) || 0,
        waterOutletPosition,
        drainPosition,
      }),
    [
      products,
      availWidthCm,
      availDepthCm,
      availHeightCm,
      installationType,
      units,
      frontClearanceCm,
      waterOutletPosition,
      drainPosition,
    ]
  );

  const compatibleSinks = useMemo(
    () =>
      products.filter(
        (p) =>
          p.category === 'Pias e cubas' &&
          (p.dimensions.widthCm || 0) <= (parseFloat(availWidthCm) || 0) &&
          (p.dimensions.depthOrLengthCm || 0) <= (parseFloat(availDepthCm) || 0)
      ),
    [products, availWidthCm, availDepthCm]
  );

  const qty = Math.max(1, parseInt(units, 10) || 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Gabinetes de Cozinha, Pias e Cubas</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Recomenda exclusivamente modelos compatíveis com o vão disponível e alerta sobre pontos hidráulicos e abertura.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Largura disp. (cm)</label>
            <input
              type="number"
              value={availWidthCm}
              onChange={(e) => setAvailWidthCm(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Profundidade (cm)</label>
            <input
              type="number"
              value={availDepthCm}
              onChange={(e) => setAvailDepthCm(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Altura máx. (cm)</label>
            <input
              type="number"
              value={availHeightCm}
              onChange={(e) => setAvailHeightCm(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de instalação</label>
            <select
              value={installationType}
              onChange={(e) => setInstallationType(e.target.value as typeof installationType)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Todos">Qualquer instalação</option>
              <option value="Com pés">Com pés (piso)</option>
              <option value="Suspenso">Suspenso</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Quantidade (un)</label>
            <input
              type="number"
              min="1"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 space-y-3">
          <p className="text-xs font-bold text-slate-800">Verificação de Incompatibilidades</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Saída de água</label>
              <select
                value={waterOutletPosition}
                onChange={(e) => setWaterOutletPosition(e.target.value as typeof waterOutletPosition)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Parede padrão">Parede padrão</option>
                <option value="Piso">Piso</option>
                <option value="Lateral">Lateral</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Ponto de esgoto</label>
              <select
                value={drainPosition}
                onChange={(e) => setDrainPosition(e.target.value as typeof drainPosition)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Parede padrão">Parede padrão</option>
                <option value="Piso">Piso</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Espaço frontal (cm)</label>
              <input
                type="number"
                value={frontClearanceCm}
                onChange={(e) => setFrontClearanceCm(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              Gabinetes dimensionalmente compatíveis ({compatibleCabinets.length})
            </h3>
            <span className="text-xs text-slate-500">
              Vão máx: {availWidthCm}×{availDepthCm}×{availHeightCm} cm
            </span>
          </div>

          {compatibleCabinets.length === 0 ? (
            <div className="p-6 text-center rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <ShieldAlert className="w-7 h-7 text-amber-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-900">
                Nenhum gabinete cadastrado cabe nas dimensões informadas
              </p>
              <p className="text-xs text-slate-600">
                Para evitar erros de obra, modelos incompatíveis foram bloqueados. Amplie as medidas do vão ou cadastre um modelo sob medida.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {compatibleCabinets.map(({ product, warnings }) => (
                <div
                  key={product.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-blue-700 transition-colors space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{product.name}</h4>
                      <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
                        <span>{product.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{product.dimensionsLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.specs.installationType}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-mono font-bold text-slate-900 tabular-nums">
                        {formatCurrency(product.price * qty)}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {qty} × {formatCurrency(product.price)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Check className="w-3.5 h-3.5" /> Compatível com largura, profundidade e altura informadas
                  </div>

                  {warnings.length > 0 && (
                    <div className="space-y-1.5">
                      {warnings.map((w, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      addItemToQuote(
                        product,
                        qty,
                        `Espaço ${availWidthCm}×${availDepthCm}×${availHeightCm} cm · ${product.dimensionsLabel}`,
                        { triggerCrossSell: true, crossSellCtx: { units: qty } }
                      )
                    }
                    className="w-full sm:w-auto px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Selecionar Gabinete e Sugerir Pia / Hidráulica
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compatible Pias e Cubas */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            Pias e Cubas Compatíveis ({compatibleSinks.length})
          </h3>
          {compatibleSinks.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma pia/cuba compatível com as dimensões informadas.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {compatibleSinks.map((sink) => (
                <div
                  key={sink.id}
                  className="p-3.5 rounded-lg border border-slate-200 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{sink.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono">
                      {sink.brand} · {sink.dimensionsLabel}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span className="text-sm font-mono font-bold text-slate-900">
                      {formatCurrency(sink.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addItemToQuote(sink, qty, `Compatível c/ vão ${availWidthCm}×${availDepthCm} cm`, {
                          triggerCrossSell: true,
                          crossSellCtx: { units: qty },
                        })
                      }
                      className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
