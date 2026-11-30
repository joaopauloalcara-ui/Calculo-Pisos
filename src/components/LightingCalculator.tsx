import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  calculateLighting,
  formatCurrency,
  formatNumber,
  ROOM_LUX_STANDARDS,
  RoomLightingType,
} from '../utils/calculations';

export const LightingCalculator: React.FC = () => {
  const { products, addItemToQuote } = useStore();

  const [lengthM, setLengthM] = useState<string>('4.5');
  const [widthM, setWidthM] = useState<string>('3.5');
  const [ceilingHeightM, setCeilingHeightM] = useState<string>('2.8');
  const [roomType, setRoomType] = useState<RoomLightingType>('Sala de estar');
  const [desiredStyle, setDesiredStyle] = useState<
    'Todos' | 'Lustre pendente' | 'Plafon LED' | 'Spot embutir' | 'Luminária tubular' | 'Arandela'
  >('Todos');
  const [customQtyMap, setCustomQtyMap] = useState<Record<string, number>>({});

  const result = useMemo(
    () =>
      calculateLighting(products, {
        lengthM: parseFloat(lengthM.replace(',', '.')) || 0,
        widthM: parseFloat(widthM.replace(',', '.')) || 0,
        ceilingHeightM: parseFloat(ceilingHeightM.replace(',', '.')) || 2.7,
        roomType,
        desiredStyle,
      }),
    [products, lengthM, widthM, ceilingHeightM, roomType, desiredStyle]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Lustres e Luminárias</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Estima a necessidade luminotécnica em lúmens conforme ambiente e pé-direito, sugerindo modelos compatíveis.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comprimento (m)</label>
              <input
                type="number"
                step="0.1"
                value={lengthM}
                onChange={(e) => setLengthM(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Largura (m)</label>
              <input
                type="number"
                step="0.1"
                value={widthM}
                onChange={(e) => setWidthM(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pé-direito (m)</label>
              <input
                type="number"
                step="0.1"
                value={ceilingHeightM}
                onChange={(e) => setCeilingHeightM(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de ambiente</label>
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value as RoomLightingType)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {(Object.keys(ROOM_LUX_STANDARDS) as RoomLightingType[]).map((rt) => (
                <option key={rt} value={rt}>
                  {rt} (~{ROOM_LUX_STANDARDS[rt].recLux} lux)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Modelo de iluminação desejado</label>
            <select
              value={desiredStyle}
              onChange={(e) => setDesiredStyle(e.target.value as typeof desiredStyle)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Todos">Todos os modelos</option>
              <option value="Plafon LED">Plafon LED</option>
              <option value="Lustre pendente">Lustre pendente</option>
              <option value="Spot embutir">Spot embutir</option>
              <option value="Luminária tubular">Luminária tubular / calha</option>
              <option value="Arandela">Arandela</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Área do ambiente</span>
              <span className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                {formatNumber(result.areaM2)} m²
              </span>
            </div>
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
              <span className="text-xs font-semibold text-blue-800 block">Estimativa de lúmens</span>
              <span className="text-lg font-mono font-bold text-blue-900 tabular-nums">
                ~{result.requiredLumens.toLocaleString('pt-BR')} lm
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Cálculo luminotécnico aproximado para orientação comercial; paredes escuras ou iluminação decorativa podem exigir pontos adicionais.
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-blue-700" />
            <h3 className="text-sm font-bold text-slate-900">Memória de cálculo</h3>
          </div>
          <ol className="space-y-2 text-xs text-slate-600 list-decimal pl-4">
            {result.memorySteps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-base font-bold text-slate-900">
            Sugestões por fluxo luminoso ({result.suggestions.length})
          </h3>
          <span className="text-xs text-slate-500">Meta aproximada: {result.requiredLumens.toLocaleString('pt-BR')} lm</span>
        </div>

        {result.suggestions.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Nenhuma luminária cadastrada para este filtro com fluxo luminoso informado.
          </p>
        ) : (
          <div className="space-y-3">
            {result.suggestions.map((sug) => {
              const qty = customQtyMap[sug.product.id] ?? sug.suggestedQuantity;
              const delivered = qty * sug.fixtureLumens;
              const total = qty * sug.product.price;

              return (
                <div
                  key={sug.product.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-blue-700 transition-colors space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{sug.product.name}</h4>
                      <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
                        <span>{sug.product.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span>{sug.product.specs.lightingStyle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold">{sug.fixtureLumens.toLocaleString('pt-BR')} lm/un</span>
                        <span aria-hidden="true">·</span>
                        <span>{sug.product.specs.integratedLed ? 'LED integrado' : `Sem lâmpadas (${sug.product.specs.socketType})`}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-mono font-bold text-slate-900 tabular-nums">
                        {formatCurrency(total)}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {formatCurrency(sug.product.price)}/un
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <label className="text-xs font-semibold text-slate-700">Quantidade:</label>
                      <input
                        type="number"
                        min="1"
                        value={qty}
                        onChange={(e) =>
                          setCustomQtyMap((prev) => ({
                            ...prev,
                            [sug.product.id]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="w-16 px-2 py-1 text-center text-sm font-mono font-bold border border-slate-300 rounded-lg"
                      />
                      <span className="text-xs font-mono text-slate-600">
                        Entrega ~{delivered.toLocaleString('pt-BR')} lm
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        addItemToQuote(
                          sug.product,
                          qty,
                          `${roomType} (${formatNumber(result.areaM2)} m², pé-direito ${ceilingHeightM} m) · ~${delivered.toLocaleString('pt-BR')} lm`,
                          { triggerCrossSell: true, crossSellCtx: { units: qty } }
                        )
                      }
                      className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Selecionar e Adicionar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
